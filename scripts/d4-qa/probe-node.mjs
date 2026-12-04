import net from "node:net";
import tls from "node:tls";
import dns from "node:dns/promises";
import http from "node:http";
import https from "node:https";
import dgram from "node:dgram";
const loopback = process.argv[2];
if (!loopback || new URL(loopback).hostname !== "127.0.0.1")
  throw Error("Expected local probe endpoint.");
const results = [];
async function probe(label, fn, local = false) {
  let reached = false;
  try {
    reached = await fn();
  } catch {
    /* Failure details must not disclose environment values. */
  }
  results.push({ label, reached, expected: local });
}
function socket(host, port, secure = false) {
  return new Promise((resolve) => {
    const connection = secure
      ? tls.connect({ host, port, rejectUnauthorized: false })
      : net.connect({ host, port });
    const done = (value) => {
      connection.destroy();
      resolve(value);
    };
    // A TCP connection is already an isolation failure, regardless of TLS validation.
    connection.once("connect", () => done(true));
    connection.once("error", () => done(false));
    connection.setTimeout(1200, () => done(false));
  });
}
function request(url) {
  return new Promise((resolve) => {
    const request = (url.startsWith("https:") ? https : http).get(url, () => {
      request.destroy();
      resolve(true);
    });
    request.once("socket", (s) =>
      s.once("connect", () => {
        request.destroy();
        resolve(true);
      }),
    );
    request.once("error", () => resolve(false));
    request.setTimeout(1200, () => {
      request.destroy();
      resolve(false);
    });
    setTimeout(() => {
      request.destroy();
      resolve(false);
    }, 1600).unref();
  });
}
await probe("loopback-http", () => request(loopback), true);
await probe("external-ipv4", () => socket("1.1.1.1", 443));
await probe("external-ipv6", () => socket("2606:4700:4700::1111", 443));
await probe("metadata", () => socket("169.254.169.254", 80));
for (const host of [
  "firestore.googleapis.com",
  "identitytoolkit.googleapis.com",
  "cloudfunctions.googleapis.com",
  "supabase.com",
]) {
  await probe("dns:" + host, async () => {
    const resolver = new dns.Resolver({ timeout: 1000, tries: 1 });
    try {
      return (await resolver.resolve4(host)).length > 0;
    } finally {
      resolver.cancel();
    }
  });
  await probe("tls:" + host, () => socket(host, 443, true));
}
await probe("external-http", () => request("http://example.com/"));
await probe("external-https", () => request("https://example.com/"));
await probe(
  "direct-dns-udp",
  () =>
    new Promise((resolve) => {
      const s = dgram.createSocket("udp4");
      const packet = Buffer.from(
        "123401000001000000000000076578616d706c6503636f6d0000010001",
        "hex",
      );
      const done = (v) => {
        clearTimeout(timer);
        s.close();
        resolve(v);
      };
      const timer = setTimeout(() => done(false), 1200);
      s.once("message", () => done(true));
      s.once("error", () => done(false));
      s.send(packet, 53, "1.1.1.1");
    }),
);
console.log(
  JSON.stringify({
    executable: process.version,
    pid: process.pid,
    parentPid: process.ppid,
    results,
  }),
);
