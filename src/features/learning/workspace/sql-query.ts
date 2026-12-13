export const sqlLimit = 4096;
export const resultLimit = 60;
const dataset = new Set(["books", "loans"]);
const aggregates = new Set(["COUNT", "SUM", "AVG", "MIN", "MAX"]);
const idPattern = /^[a-z][a-z0-9_]{0,29}$/i;
const invalid = () => {
  throw new Error("query-not-supported");
};
const quoted = (name: string) => '"' + name.toLowerCase() + '"';

/** Compile the supported read-only grammar. Only literal parameters, not raw input, reach SQLite. */
export function compileQuery(input: string) {
  if (!input.trim() || input.length > sqlLimit) return invalid();
  const pattern =
    /\s+|'(?:''|[^']){0,160}'|\d{1,10}(?:\.\d{1,6})?\b|[a-z][a-z0-9_]{0,29}\b|<=|>=|<>|!=|[=<>.,()*;-]/giy;
  const tokens: string[] = [];
  while (pattern.lastIndex < input.length) {
    const match = pattern.exec(input);
    if (!match || tokens.length > 220) return invalid();
    if (!/^\s+$/.test(match[0])) tokens.push(match[0]);
  }
  let position = 0;
  const values: (string | number)[] = [];
  const peek = () => tokens[position]?.toUpperCase();
  function take(token: string) {
    if (peek() !== token) return false;
    position++;
    return true;
  }
  function expect(token: string) {
    if (!take(token)) invalid();
  }
  function identifier() {
    const next = tokens[position++] ?? "";
    return idPattern.test(next) ? next : invalid();
  }
  function column() {
    const first = quoted(identifier());
    return take(".") ? first + "." + quoted(identifier()) : first;
  }
  function value(): string {
    if (take("(")) {
      expect("SELECT");
      const fn = peek() ?? "";
      if (!aggregates.has(fn)) return invalid();
      position++;
      expect("(");
      const field = fn === "COUNT" && take("*") ? "*" : column();
      expect(")");
      expect("FROM");
      const from = table();
      expect(")");
      return `(SELECT ${fn}(${field}) FROM ${from})`;
    }
    const next = tokens[position] ?? "";
    if (take("NULL")) return "NULL";
    if (next.startsWith("'")) {
      const content = next.slice(1, -1).replaceAll("''", "'");
      if (content.length > 80 || /\p{Cc}/u.test(content)) return invalid();
      values.push(content);
      position++;
      return "?";
    }
    const negative = take("-");
    const number = tokens[position] ?? "";
    if (/^\d/.test(number)) {
      values.push(Number(number) * (negative ? -1 : 1));
      position++;
      return "?";
    }
    if (negative) return invalid();
    if (aggregates.has(peek() ?? "") && tokens[position + 1] === "(") {
      const fn = peek();
      position += 2;
      const field = fn === "COUNT" && take("*") ? "*" : column();
      expect(")");
      return `${fn}(${field})`;
    }
    return column();
  }
  function comparison(depth = 0): string {
    if (depth > 4) return invalid();
    if (take("(")) {
      const nested = condition(depth + 1);
      expect(")");
      return `(${nested})`;
    }
    const left = value();
    if (take("IS")) {
      const not = take("NOT");
      expect("NULL");
      return left + (not ? " IS NOT NULL" : " IS NULL");
    }
    const operator = peek() ?? "";
    if (!["=", "!=", "<>", "<", ">", "<=", ">=", "LIKE"].includes(operator)) return invalid();
    position++;
    return `${left} ${operator} ${value()}`;
  }
  function condition(depth = 0) {
    let expression = comparison(depth);
    while (peek() === "AND" || peek() === "OR") {
      const operator = peek();
      position++;
      expression += ` ${operator} ${comparison(depth)}`;
    }
    return expression;
  }
  function list(read: () => string) {
    const result = [read()];
    while (take(",")) {
      if (result.length >= 12) invalid();
      result.push(read());
    }
    return result.join(", ");
  }
  function table() {
    const name = identifier().toLowerCase();
    if (!dataset.has(name)) return invalid();
    return quoted(name) + (take("AS") ? " AS " + quoted(identifier()) : "");
  }
  expect("SELECT");
  const distinct = take("DISTINCT");
  const fields = take("*")
    ? "*"
    : list(() => value() + (take("AS") ? " AS " + quoted(identifier()) : ""));
  expect("FROM");
  let sql = "SELECT " + (distinct ? "DISTINCT " : "") + fields + " FROM " + table();
  const left = take("LEFT");
  const inner = !left && take("INNER");
  if (left || inner || peek() === "JOIN") {
    expect("JOIN");
    sql += (left ? " LEFT JOIN " : " INNER JOIN ") + table();
    expect("ON");
    sql += " ON " + condition();
  }
  if (take("WHERE")) sql += " WHERE " + condition();
  if (take("GROUP")) {
    expect("BY");
    sql += " GROUP BY " + list(column);
    if (take("HAVING")) sql += " HAVING " + condition();
  }
  if (take("ORDER")) {
    expect("BY");
    sql +=
      " ORDER BY " + list(() => value() + (take("DESC") ? " DESC" : take("ASC") ? " ASC" : ""));
  }
  let limit = resultLimit;
  if (take("LIMIT")) {
    const requested = tokens[position++] ?? "";
    if (!/^\d{1,3}$/.test(requested)) return invalid();
    limit = Math.min(resultLimit, Number(requested));
  }
  take(";");
  if (position !== tokens.length) return invalid();
  return { text: sql + " LIMIT " + limit, values };
}
