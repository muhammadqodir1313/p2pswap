// Small decoding tools for the CTF page. Pure functions, so tests and the page share them.

/** Base64 to UTF-8 text; null when the input is not valid Base64. */
export function fromBase64(input: string) {
  const clean = input.replace(/\s+/g, "");
  if (!clean || !/^[A-Za-z0-9+/]+={0,2}$/.test(clean) || clean.length % 4 === 1) return null;
  try {
    const bytes = Uint8Array.from(atob(clean), (ch) => ch.charCodeAt(0));
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return null;
  }
}

/** Hex to UTF-8 text; null when the input is not an even run of hex digits. */
export function fromHex(input: string) {
  const clean = input.replace(/\s+/g, "");
  if (!clean || clean.length % 2 !== 0 || !/^[0-9a-fA-F]+$/.test(clean)) return null;
  try {
    const bytes = Uint8Array.from(clean.match(/../g)!, (pair) => parseInt(pair, 16));
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return null;
  }
}

/** Shifts Latin letters by `shift` places (negative shifts go back); other characters stay. */
export function caesar(input: string, shift: number) {
  const k = ((Math.trunc(shift) % 26) + 26) % 26;
  return input.replace(/[a-z]/gi, (ch) => {
    const base = ch <= "Z" ? 65 : 97;
    return String.fromCharCode(((ch.charCodeAt(0) - base + k) % 26) + base);
  });
}
