import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { resolveEmulatorSettings } from "../src/lib/firebase-environment.ts";

describe("fail-closed browser emulator configuration", () => {
  it("leaves normal configuration untouched when emulator mode is absent", () => {
    assert.equal(resolveEmulatorSettings(false, false, "example.com"), undefined);
  });
  it("allows only the isolated demo project and loopback endpoints", () => {
    const settings = resolveEmulatorSettings(true, true, "127.0.0.1");
    assert.equal(settings.projectId, "demo-peerswap");
    assert.equal(settings.databaseId, "(default)");
    assert.equal(settings.host, "127.0.0.1");
  });
  it("rejects production builds requesting emulator mode", () => {
    assert.throws(() => resolveEmulatorSettings(true, false, "127.0.0.1"), /loopback/);
  });
  it("rejects remote browser hosts, while permitting local SSR initialization", () => {
    assert.throws(() => resolveEmulatorSettings(true, true, "example.com"), /loopback/);
    assert.equal(resolveEmulatorSettings(true, true).projectId, "demo-peerswap");
  });
});
