import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { test } from "node:test";
import AxeBuilder from "@axe-core/playwright";
import { chromium, expect } from "@playwright/test";
import { learningFixture } from "../test/learning-emulator-fixture.mjs";

const root = "http://127.0.0.1:3000";

test("network lab: build a network, configure a router by commands and ping", async (t) => {
  const fixture = await learningFixture();
  t.after(fixture.close);
  const learner = await fixture.learner();
  const browser = await chromium.launch({
    channel: "chrome",
    headless: true,
    chromiumSandbox: true,
  });
  t.after(() => browser.close());
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  const output = join(process.env.QA_RESULTS, "network-lab");
  await mkdir(output, { recursive: true });
  const capture = (name) => page.screenshot({ path: join(output, name + ".png") });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));

  await page.goto(root + "/login");
  await page.locator("#email").fill(learner.email);
  await page.locator("#password").fill(learner.password);
  await page.locator('form button[type="submit"]').click();
  await expect(page).toHaveURL(/dashboard/);

  await page.goto(root + "/learn/catalog");
  await page.getByRole("link", { name: "Tarmoq laboratoriyasi" }).click();
  await expect(page.getByRole("heading", { name: "Tarmoq laboratoriyasi" })).toBeVisible();
  await page.waitForTimeout(800);
  await capture("home");

  // Task 1: build from an empty canvas with the toolbar and the cable tool.
  await page.getByRole("listitem").filter({ hasText: "Birinchi tarmoq" }).getByRole("link").click();
  const toolbar = page.getByRole("toolbar", { name: "Qurilmalar va asboblar" });
  await toolbar.getByRole("button", { name: "Kompyuter" }).click();
  await toolbar.getByRole("button", { name: "Kompyuter" }).click();
  await toolbar.getByRole("button", { name: "Kommutator" }).click();
  const pc0 = page.getByRole("button", { name: "Kompyuter PC0" });
  const before = await pc0.boundingBox();
  await page.mouse.move(before.x + before.width / 2, before.y + before.height / 2);
  await page.mouse.down();
  await page.mouse.move(before.x + 40, before.y + 260, { steps: 6 });
  await page.mouse.up();
  const after = await pc0.boundingBox();
  assert.ok(after.y > before.y + 150, "a device can be dragged");
  await toolbar.getByRole("button", { name: "Kabel" }).click();
  for (const name of ["Kompyuter PC0", "Kommutator Switch0", "Kompyuter PC1", "Kommutator Switch0"])
    await page.getByRole("button", { name }).click();
  await expect(page.getByText("Ulandi: PC1 Fa0 — Switch0 Fa0/2")).toBeVisible();
  await toolbar.getByRole("button", { name: "Kabel" }).click();
  for (const [name, ip] of [
    ["Kompyuter PC0", "192.168.1.10"],
    ["Kompyuter PC1", "192.168.1.11"],
  ]) {
    await page.getByRole("button", { name }).click();
    await page.getByLabel("IP manzil").fill(ip);
    await page.getByLabel("Maska").fill("255.255.255.0");
  }
  await page.getByRole("button", { name: "Kompyuter PC0" }).click();
  await page.getByRole("button", { name: "Buyruq satri" }).click();
  await page.locator("#nl-command").fill("ping 192.168.1.11");
  await page.locator("#nl-command").press("Enter");
  await expect(page.getByLabel("Buyruq natijalari")).toContainText("Received = 4");
  await expect(page.getByText("Natija · 4/4")).toBeVisible();
  await capture("task-1-done");

  // Task 3: configure the router by commands, the PCs by settings, then ping across.
  await page.getByRole("link", { name: "Laboratoriya" }).click();
  await expect(
    page.getByRole("listitem").filter({ hasText: "Birinchi tarmoq" }).getByText("Bajarildi"),
  ).toBeVisible();
  await page.getByRole("listitem").filter({ hasText: "IP manzillash" }).getByRole("link").click();
  await page.getByRole("button", { name: "Marshrutizator R1" }).click();
  const command = page.locator("#nl-command");
  for (const line of [
    "enable",
    "conf t",
    "int g0/0",
    "ip address 192.168.10.1 255.255.255.0",
    "no shutdown",
    "exit",
    "int g0/1",
    "ip address 192.168.20.1 255.255.255.0",
    "no shut",
    "end",
    "show ip interface brief",
  ]) {
    await command.fill(line);
    await command.press("Enter");
  }
  await expect(page.getByLabel("Buyruq natijalari")).toContainText(
    /GigabitEthernet0\/1\s+192\.168\.20\.1\s+YES manual up\s+up/,
  );
  await capture("task-3-router-cli");
  for (const [name, ip, gateway] of [
    ["Kompyuter PC-A", "192.168.10.10", "192.168.10.1"],
    ["Kompyuter PC-B", "192.168.20.10", "192.168.20.1"],
  ]) {
    await page.getByRole("button", { name }).click();
    await page.getByLabel("IP manzil").fill(ip);
    await page.getByLabel("Maska").fill("255.255.255.0");
    await page.getByLabel("Shlyuz (gateway)").fill(gateway);
  }
  await page.getByRole("button", { name: "Kompyuter PC-A" }).click();
  await page.getByRole("button", { name: "Buyruq satri" }).click();
  await command.fill("ping 192.168.20.10");
  await command.press("Enter");
  await expect(page.locator(".nl-packet")).toBeVisible();
  await page.waitForTimeout(700);
  await capture("task-3-packet");
  await expect(page.getByText("Topshiriq bajarildi!")).toBeVisible();
  await expect(page.getByText("Natija · 5/5")).toBeVisible();
  await capture("task-3-done");

  const axe = await new AxeBuilder({ page })
    .include(".nl-editor")
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  assert.deepEqual(
    axe.violations.map(({ id }) => id),
    [],
  );

  // Saved on this device: a reload keeps the finished task.
  await page.reload();
  await expect(page.getByText("Natija · 5/5")).toBeVisible();

  // Lab v2: the VLAN lesson beside the lab, configured by commands.
  await page.goto(root + "/learn/lab");
  await page
    .getByRole("listitem")
    .filter({ hasText: "VLAN: bitta kommutator" })
    .getByRole("link")
    .click();
  await expect(page).toHaveURL(/\/learn\/lab\/vlan-basics$/);
  const lessonPane = page.getByRole("complementary", { name: "Dars" });
  await expect(lessonPane.getByRole("progressbar", { name: "Dars jarayoni" })).toBeVisible();
  await expect(lessonPane.getByRole("cell", { name: "20 BUXGALTERIYA" }).first()).toBeVisible();
  await page.waitForTimeout(800);
  await capture("vlan-split");
  await page.getByRole("button", { name: "S1", exact: false }).filter({ hasText: "S1" }).click();
  const term = page.locator("#nl-command");
  for (const line of [
    "enable",
    "conf t",
    "vlan 10",
    "name SOTUV",
    "vlan 20",
    "name BUXGALTERIYA",
    "int fa0/1",
    "switchport mode access",
    "switchport access vlan 10",
    "int fa0/2",
    "switchport access vlan 10",
    "int fa0/3",
    "switchport access vlan 20",
    "int fa0/4",
    "switchport access vlan 20",
    "end",
    "show vlan brief",
  ]) {
    await term.fill(line);
    await term.press("Enter");
  }
  await expect(page.getByLabel("Buyruq natijalari")).toContainText(
    /20\s+BUXGALTERIYA\s+active\s+Fa0\/3, Fa0\/4/,
  );
  await page.getByRole("button", { name: "Kompyuter PC-A" }).click();
  await page.getByRole("button", { name: "Buyruq satri" }).click();
  await term.fill("ping 192.168.1.13");
  await term.press("Enter");
  await expect(page.getByLabel("Buyruq natijalari")).toContainText("boshqa VLAN da");
  await page.getByRole("button", { name: "Tekshirish" }).click();
  await expect(page.getByText("Natija · 5/5")).toBeVisible();
  await expect(page.getByText("Topshiriq bajarildi!")).toBeVisible();
  await capture("vlan-done");
  await page.getByRole("button", { name: "Darsni yashirish" }).click();
  await expect(lessonPane).toBeHidden();
  await page.getByRole("button", { name: "To‘liq ekran" }).click();
  await expect(page.getByRole("button", { name: "Kichraytirish" })).toBeVisible();
  await capture("vlan-fullscreen");
  await page.getByRole("button", { name: "Kichraytirish" }).click();
  await page.getByRole("button", { name: "Darsni ko‘rsatish" }).click();
  const axeSplit = await new AxeBuilder({ page })
    .include(".nl-editor")
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  assert.deepEqual(
    axeSplit.violations.map(({ id }) => id),
    [],
  );

  await page.setViewportSize({ width: 390, height: 844 });
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth))
    .toBeLessThanOrEqual(0);
  await capture("vlan-390-lesson");
  await page.getByRole("button", { name: "Laboratoriya", exact: true }).click();
  await expect(lessonPane).toBeHidden();
  await expect(page.getByRole("button", { name: "Kompyuter PC-A" })).toBeVisible();
  await capture("vlan-390-lab");
  await page.goto(root + "/learn/courses/networks-fundamentals/lessons/net-ipv4-subnet");
  await expect(page.locator(".learning-steps").getByText("IPv4 manzil 32 bitdan")).toBeVisible();
  await page.waitForTimeout(800);
  await capture("course-steps-subnet-390");
  await expect(
    page.getByRole("heading", { name: "Amaliyot: tarmoq laboratoriyasi" }),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: "Laboratoriyani ochish" })).toHaveAttribute(
    "href",
    /\/learn\/lab\/ip-addressing$/,
  );

  // Networks course module 1: short steps come before the published lesson text.
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(root + "/learn/courses/networks-fundamentals/lessons/net-devices");
  const stepsBox = page.locator(".learning-steps");
  const next = stepsBox.getByRole("button", { name: "Davom etish" });
  await expect(stepsBox.getByRole("heading", { name: /Kommutator \(switch\)/ })).toBeVisible();
  await next.click();
  await next.click();
  await stepsBox.getByRole("button", { name: "Marshrutizator" }).click();
  await expect(stepsBox.getByRole("status")).toContainText("Unchalik emas");
  await stepsBox.getByRole("button", { name: "Kommutator" }).click();
  await expect(stepsBox.getByRole("status")).toContainText("To‘g‘ri!");
  await capture("course-steps-quiz");
  await next.click();
  await next.click();
  await stepsBox.getByRole("button", { name: "Marshrutizator" }).click();
  await next.click();
  await stepsBox.getByRole("button", { name: "Tugatish" }).click();
  await expect(stepsBox).toContainText("Pastda darsning to‘liq matni");
  await expect(page.locator(".learning-reading")).toBeVisible();
  // Let the finish card fade in before measuring contrast.
  await stepsBox.evaluate((el) =>
    Promise.all(el.getAnimations({ subtree: true }).map((a) => a.finished)),
  );
  const axeSteps = await new AxeBuilder({ page })
    .include(".learning-steps")
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  assert.deepEqual(
    axeSteps.violations.map(({ id }) => id),
    [],
  );
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(root + "/learn/courses/networks-fundamentals/lessons/net-what-is");
  await expect(page.locator(".learning-steps").getByRole("progressbar")).toBeVisible();
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth))
    .toBeLessThanOrEqual(0);
  await page.waitForTimeout(800);
  await capture("course-steps-390");

  // Lab v3: DHCP, DNS and OSPF through the same command line.
  await page.setViewportSize({ width: 1440, height: 900 });
  const cliOut = page.getByLabel("Buyruq natijalari");
  const typeLines = async (lines) => {
    for (const line of lines) {
      await term.fill(line);
      await term.press("Enter");
    }
  };
  const openCli = async (name) => {
    await page.getByRole("button", { name }).click();
    await page.getByRole("button", { name: "Buyruq satri" }).click();
  };
  await page.goto(root + "/learn/lab");
  await expect(
    page.getByRole("heading", { name: "OSPF: routerlar yo‘lni o‘zi topadi" }),
  ).toBeVisible();
  await page.goto(root + "/learn/lab/dhcp");
  await openCli("Marshrutizator R1");
  await typeLines([
    "enable",
    "conf t",
    "ip dhcp excluded-address 192.168.1.1 192.168.1.10",
    "ip dhcp pool OFIS",
    "network 192.168.1.0 255.255.255.0",
    "default-router 192.168.1.1",
    "dns-server 192.168.1.1",
    "end",
  ]);
  for (const pc of ["Kompyuter PC-B", "Kompyuter PC-A"]) {
    await openCli(pc);
    await typeLines(["ipconfig /renew"]);
  }
  await expect(cliOut).toContainText("IP Address......................: 192.168.1.12");
  await typeLines(["ping 192.168.1.11"]);
  await expect(cliOut).toContainText("Reply from 192.168.1.11");
  await page.getByRole("button", { name: "Sozlamalar" }).click();
  await expect(page.getByText("Manzil DHCP dan olingan.")).toBeVisible();
  await page.getByRole("button", { name: "Tekshirish" }).click();
  await expect(page.getByText("Natija · 4/4")).toBeVisible();
  await capture("v3-dhcp-done");

  await page.goto(root + "/learn/lab/dns");
  await openCli("Marshrutizator R1");
  await typeLines([
    "enable",
    "conf t",
    "ip host sayt.nur.local 192.168.1.20",
    "ip dns server",
    "end",
  ]);
  await page.getByRole("button", { name: "Kompyuter PC-A" }).click();
  await page.getByRole("button", { name: "Sozlamalar" }).click();
  await page.getByLabel("DNS server").fill("192.168.1.1");
  await page.getByRole("button", { name: "Buyruq satri" }).click();
  await typeLines(["nslookup sayt.nur.local", "ping sayt.nur.local"]);
  await expect(cliOut).toContainText("Pinging sayt.nur.local [192.168.1.20]");
  await page.getByRole("button", { name: "Tekshirish" }).click();
  await expect(page.getByText("Natija · 4/4")).toBeVisible();
  await capture("v3-dns-done");

  await page.goto(root + "/learn/lab/ospf");
  for (const [router, nets] of [
    ["R1", ["192.168.1.0 0.0.0.255", "10.0.0.0 0.0.0.3"]],
    ["R2", ["10.0.0.0 0.0.0.3", "10.0.0.4 0.0.0.3"]],
    ["R3", ["10.0.0.4 0.0.0.3", "192.168.3.0 0.0.0.255"]],
  ]) {
    await openCli("Marshrutizator " + router);
    await typeLines([
      "enable",
      "conf t",
      "router ospf 1",
      ...nets.map((n) => "network " + n + " area 0"),
      "end",
    ]);
  }
  await typeLines(["show ip route"]);
  await expect(cliOut).toContainText("O    192.168.1.0/24 [110/3] via 10.0.0.5");
  await openCli("Kompyuter PC-A");
  await typeLines(["ping 192.168.3.10"]);
  await expect(cliOut).toContainText("Reply from 192.168.3.10");
  await page.getByRole("button", { name: "Tekshirish" }).click();
  await expect(page.getByText("Natija · 4/4")).toBeVisible();
  await page.waitForTimeout(600);
  await capture("v3-ospf-done");

  // Troubleshooting: a planted fault named by the hint, fixed by command and in Settings.
  await page.goto(root + "/learn/lab/fault-office");
  await openCli("Kompyuter PC-A");
  await typeLines(["ping 192.168.2.10"]);
  await expect(cliOut).toContainText("R1 G0/1: interfeys o‘chiq");
  await openCli("Marshrutizator R1");
  await typeLines(["enable", "conf t", "interface g0/1", "no shutdown", "end"]);
  await page.getByRole("button", { name: "Kompyuter PC-B" }).click();
  await page.getByRole("button", { name: "Sozlamalar" }).click();
  await page.getByLabel("Shlyuz (gateway)").fill("192.168.1.1");
  await page.getByRole("button", { name: "Tekshirish" }).click();
  await expect(page.getByText("Natija · 3/3")).toBeVisible();
  await page.waitForTimeout(600);
  await capture("fault-office-done");
  await page.goto(root + "/learn/courses/networks-fundamentals/lessons/net-troubleshoot");
  await expect(page.getByRole("link", { name: /Laboratoriyani ochish: Nosozlik/ })).toHaveCount(3);
  await page.goto(root + "/learn/lab/ospf");
  await expect(page.locator(".nl-editor")).toBeVisible();
  const axeV3 = await new AxeBuilder({ page })
    .include(".nl-editor")
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  assert.deepEqual(
    axeV3.violations.map(({ id }) => id),
    [],
  );
  assert.deepEqual(errors, []);
});
