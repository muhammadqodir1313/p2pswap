const allowed = new Set(
  "a article aside b blockquote br button caption code dd details div dl dt em fieldset figcaption figure footer h1 h2 h3 h4 h5 h6 header hr i img input label legend li main mark nav ol p pre section small span strong summary table tbody td th thead tr ul".split(
    " ",
  ),
);
const voidTags = new Set(["br", "hr", "img", "input"]);
const attributes = [
  "id",
  "class",
  "title",
  "alt",
  "role",
  "aria-label",
  "placeholder",
  "for",
  "scope",
];
const policy =
  "default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; form-action 'none'; base-uri 'none'; connect-src 'none'; object-src 'none'; frame-src 'none'";
const escape = (text: string) =>
  text.replace(/[&<>"']/g, (char) => {
    if (char === "&") return "&amp;";
    if (char === "<") return "&lt;";
    if (char === ">") return "&gt;";
    return char === '"' ? "&quot;" : "&#39;";
  });

export function previewDocument(html: string, css: string, locale: string) {
  if (html.length > 12_000 || css.length > 8_000) return null;
  const clean = css.replace(/\/\*[\s\S]*?\*\//g, "");
  if (
    /[\\<>]/.test(clean) ||
    /(?:url|image-set|paint|expression)\s*\(|@(?!media\b|supports\b)|\banimation(?:-|\s*:)/i.test(
      clean,
    ) ||
    (clean.match(/\{/g)?.length ?? 0) > 80
  )
    return null;
  const template = document.createElement("template");
  template.innerHTML = html;
  let count = 0;
  let excessiveDepth = false;
  function serialize(node: Node, depth: number): string {
    if (++count > 450) return "";
    if (depth > 28) {
      excessiveDepth = true;
      return "";
    }
    if (node.nodeType === Node.TEXT_NODE) return escape(node.nodeValue ?? "");
    if (!(node instanceof Element) || node.namespaceURI !== "http://www.w3.org/1999/xhtml")
      return "";
    const tag = node.localName;
    if (!allowed.has(tag)) return "";
    const props = attributes
      .flatMap((name) => {
        const value = node.getAttribute(name);
        return value === null ? [] : [` ${name}="${escape(value.slice(0, 200))}"`];
      })
      .join("");
    const opening = `<${tag}${props}>`;
    return voidTags.has(tag)
      ? opening
      : opening +
          Array.from(node.childNodes, (child) => serialize(child, depth + 1)).join("") +
          `</${tag}>`;
  }
  const body = Array.from(template.content.childNodes, (node) => serialize(node, 0)).join("");
  if (count > 450 || excessiveDepth) return null;
  return `<!doctype html><html lang="${locale === "en" ? "en" : "uz"}"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${policy}"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:16px;font:16px system-ui;overflow-wrap:anywhere}*{box-sizing:border-box} ${clean}</style></head><body>${body}</body></html>`;
}
