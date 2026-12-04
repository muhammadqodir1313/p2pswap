import { createRequire } from "node:module";
const externalAttempts = [];
function guard(input, protocol = "http:") {
  const url =
    typeof input === "string" || input instanceof URL
      ? new URL(input)
      : new URL(
          `${protocol}//${input.hostname || input.host || "localhost"}${input.port && !(input.hostname || input.host || "localhost").includes(":") ? ":" + input.port : ""}`,
        );
  if (
    !["127.0.0.1", "localhost"].includes(url.hostname) ||
    url.port !== "8487" ||
    url.protocol !== "http:"
  ) {
    externalAttempts.push({ protocol: url.protocol, host: url.hostname, port: url.port });
    throw new Error("H rejected non-emulator transport before dispatch");
  }
}
const require = createRequire(import.meta.url);
for (const name of ["http", "https"]) {
  const api = require("node:" + name),
    original = api.request;
  api.request = function (input, ...args) {
    guard(input, name + ":");
    return original.call(this, input, ...args);
  };
}
const h2 = require("node:http2"),
  connect = h2.connect;
h2.connect = function (authority, ...args) {
  guard(authority);
  return connect.call(this, authority, ...args);
};
const fetchOriginal = globalThis.fetch;
globalThis.fetch = (input, init) => {
  guard(typeof input === "string" || input instanceof URL ? input : input.url);
  return fetchOriginal(input, init);
};

export { externalAttempts };
