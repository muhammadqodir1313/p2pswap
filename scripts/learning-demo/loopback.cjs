const net = require("node:net");
const dns = require("node:dns");
const dgram = require("node:dgram");

function assertLoopback(host) {
  if (
    host === undefined ||
    ["127.0.0.1", "localhost", "::1", "[::1]", "::ffff:127.0.0.1"].includes(
      String(host).toLowerCase(),
    )
  )
    return;
  throw Object.assign(new Error("Learning demo denied non-loopback transport."), {
    code: "ERR_LEARNING_DEMO_NETWORK",
  });
}

const connect = net.Socket.prototype.connect;
net.Socket.prototype.connect = function (...args) {
  const target = Array.isArray(args[0]) ? args[0][0] : args[0];
  const host =
    target && typeof target === "object"
      ? target.host
      : typeof target === "number"
        ? args[1]
        : undefined;
  if (typeof host === "string") assertLoopback(host);
  return Reflect.apply(connect, this, args);
};
for (const api of [dns, dns.promises]) {
  const lookup = api.lookup;
  api.lookup = function (host, ...args) {
    assertLoopback(host);
    return Reflect.apply(lookup, this, [host, ...args]);
  };
}
for (const api of [dns, dns.promises, dns.Resolver.prototype, dns.promises.Resolver.prototype]) {
  for (const method of Object.getOwnPropertyNames(api)) {
    if ((method.startsWith("resolve") || method === "reverse") && typeof api[method] === "function")
      api[method] = () => assertLoopback("external DNS");
  }
}
const connectUdp = dgram.Socket.prototype.connect;
dgram.Socket.prototype.connect = function (port, host, ...args) {
  if (typeof host === "string") assertLoopback(host);
  return Reflect.apply(connectUdp, this, [port, host, ...args]);
};
const sendUdp = dgram.Socket.prototype.send;
dgram.Socket.prototype.send = function (...args) {
  const host = typeof args[2] === "string" ? args[2] : args[4];
  if (typeof host === "string") assertLoopback(host);
  return Reflect.apply(sendUdp, this, args);
};
