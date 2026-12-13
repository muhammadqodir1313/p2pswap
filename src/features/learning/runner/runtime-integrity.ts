/**
 * SHA-256 digests (hex) of the pinned `pyodide@314.0.8` runtime files, as published on npm and
 * locked in package-lock.json (tarball integrity sha512-74Wq1kXO…). The page checks every file
 * against these digests before it hands anything to the sandbox; a mismatch fails closed and no
 * code runs. A version bump must update these values (`test/learning-runner-integrity.unit.test.mjs`
 * fails until it does).
 */
export const pyodideVersion = "314.0.8";

export const pyodideDigests = {
  loader: "1bb8cc14f9405aaa7cd4e00c12edd0a8539de9cc026618d6ee5a9663f367dc70", // pyodide.mjs
  asm: "22514b8be6980e28a02c8b1d6387ce8dfe666fc4edf8d547cff5dce29ff4d972", // pyodide.asm.mjs
  wasm: "e14d49ceca9b4a0e274ea918f3a898de2d3880b6e5573a6cfe1a2267ecc70329", // pyodide.asm.wasm
  stdlib: "2bd3394a145bfbbe5bbc9d9d6ab9136abbb986c6fef6c142b3a2962227aa5c28", // python_stdlib.zip
  lock: "5dc2fc119108bc148c7457dc86e7675b5c87e1cafd420b9c34c1eaef7b36c010", // pyodide-lock.json
} as const;

export type PyodideAssetName = keyof typeof pyodideDigests;

async function hex(data: ArrayBuffer | Uint8Array) {
  const digest = await crypto.subtle.digest("SHA-256", data as BufferSource);
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

/** Throws unless every asset matches its pinned digest. Text assets are hashed as UTF-8. */
export async function verifyPyodideAssets(
  assets: Record<PyodideAssetName, string | ArrayBuffer>,
): Promise<void> {
  const encoder = new TextEncoder();
  const names = Object.keys(pyodideDigests) as PyodideAssetName[];
  const actual = await Promise.all(
    names.map((name) => {
      const value = assets[name];
      return hex(typeof value === "string" ? encoder.encode(value) : value);
    }),
  );
  const bad = names.filter((name, index) => actual[index] !== pyodideDigests[name]);
  if (bad.length) throw new Error("runtime integrity check failed: " + bad.join(", "));
}
