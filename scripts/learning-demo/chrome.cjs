const { mkdtempSync } = require("node:fs");
const { join } = require("node:path");
const { chromium } = require("playwright");

const stage = process.env.LEARNING_DEMO_STAGE;
if (!stage || !process.env.LEARNING_DEMO_CHROME)
  throw new Error("Missing verified Learning demo browser settings.");
const launch = chromium.launchPersistentContext.bind(chromium);
const localPorts = new Set(["3000", "8187", "9197", "5187"]);

function localHttp(raw) {
  const url = new URL(raw);
  return url.hostname === "127.0.0.1" && localPorts.has(url.port);
}

async function protect(context, proxyProbe) {
  if (!proxyProbe)
    await context.route("**/*", (route) => {
      const url = route.request().url();
      return localHttp(url) || url.startsWith("data:") || url.startsWith("blob:")
        ? route.continue()
        : route.abort();
    });
  await context.routeWebSocket("**/*", (socket) => {
    const url = new URL(socket.url());
    if (url.hostname === "127.0.0.1" && url.port === "3000") socket.connectToServer();
    else socket.close({ code: 1008, reason: "Learning demo WebSocket denied" });
  });
  context.setDefaultTimeout(14000);
  context.setDefaultNavigationTimeout(20000);
}

chromium.launch = async ({ proxyProbe = false, headless = true } = {}) => {
  const directory = mkdtempSync(join(stage, "chrome-profile-"));
  const profile = await launch(directory, {
    channel: "chrome",
    executablePath: process.env.LEARNING_DEMO_CHROME,
    headless,
    chromiumSandbox: true,
    serviceWorkers: "block",
    proxy: { server: "http://127.0.0.1:4197", bypass: "127.0.0.1" },
    timeout: 20000,
    env: {
      ...process.env,
      APPDATA: process.env.LEARNING_DEMO_HOST_APPDATA,
      USERPROFILE: process.env.LEARNING_DEMO_HOST_PROFILE,
    },
    args: ["--disable-quic", "--force-webrtc-ip-handling-policy=disable_non_proxied_udp"],
  });
  try {
    await protect(profile, proxyProbe);
    const browser = profile.browser();
    if (!browser) throw new Error("Chrome did not create the isolated browser.");
    const create = browser.newContext.bind(browser);
    browser.newContext = async (options = {}) => {
      const context = await create({ ...options, serviceWorkers: "block" });
      await protect(context, proxyProbe);
      return context;
    };
    browser.close = () => profile.close();
    return browser;
  } catch (error) {
    await profile.close();
    throw error;
  }
};
