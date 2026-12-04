import assert from "node:assert/strict";
import { writeFile } from "node:fs/promises";
import { demoConfig } from "../scripts/demo-config.mjs";
import { credentials, demoBrowser } from "../scripts/demo-tools.mjs";
import { expect } from "@playwright/test";
const config = demoConfig(),
  session = await demoBrowser(config),
  p = session.page,
  rows = [];
async function sample(name, selector, property, backgroundSelector, minimum) {
  const colors = await p.evaluate(
    ({ selector, property, backgroundSelector }) => {
      const foreground = getComputedStyle(document.querySelector(selector))[property];
      const background = getComputedStyle(
        document.querySelector(backgroundSelector),
      ).backgroundColor;
      const c = document.createElement("canvas");
      c.width = c.height = 1;
      const x = c.getContext("2d");
      const rgb = (color) => {
        x.clearRect(0, 0, 1, 1);
        x.fillStyle = "#0b0b0c";
        x.fillRect(0, 0, 1, 1);
        x.fillStyle = background;
        x.fillRect(0, 0, 1, 1);
        x.fillStyle = color;
        x.fillRect(0, 0, 1, 1);
        return [...x.getImageData(0, 0, 1, 1).data].slice(0, 3);
      };
      return { foreground: rgb(foreground), background: rgb(background) };
    },
    { selector, property, backgroundSelector },
  );
  const luminance = (rgb) =>
    rgb
      .map((n) => n / 255)
      .map((n) => (n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4))
      .reduce((s, n, i) => s + n * [0.2126, 0.7152, 0.0722][i], 0);
  const a = luminance(colors.foreground),
    b = luminance(colors.background),
    ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  rows.push({ name, ratio: Number(ratio.toFixed(2)), minimum });
  assert.ok(ratio >= minimum, name + " contrast " + ratio.toFixed(2));
}
try {
  await sample("dark primary button text", "[type=submit]", "color", "[type=submit]", 4.5);
  await sample(
    "dark form secondary text",
    ".peer-auth-panel h1 + p",
    "color",
    ".peer-auth-panel",
    4.5,
  );
  await sample("dark input boundary", "#email", "borderTopColor", "#email", 3);
  const state = await credentials(config);
  await p.locator("#email").fill(state.users[0].email);
  await p.locator("#password").fill(state.users[0].password);
  await p.locator("#password").press("Enter");
  await expect(p.locator(".ui-filter-panel")).toBeVisible();
  await sample(
    "light secondary text",
    ".ui-page-heading > p:last-child",
    "color",
    ".peer-app",
    4.5,
  );
  await sample(
    "light input boundary",
    ".ui-search-field input",
    "borderTopColor",
    ".ui-search-field input",
    3,
  );
  await sample(
    "light outline action boundary",
    ".ui-filter-panel [data-variant=outline]",
    "borderTopColor",
    ".ui-filter-panel [data-variant=outline]",
    3,
  );
  await writeFile("e2e/artifacts/ui1/contrast.json", JSON.stringify(rows, null, 2));
  console.log(JSON.stringify(rows));
} finally {
  await session.browser.close();
}
