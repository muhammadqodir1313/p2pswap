async (page) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.screencast.start({ path: "e2e/artifacts/scroll/refined-motion.webm", fps: 30 });
  await page.goto("http://127.0.0.1:3000/");
  await page.waitForTimeout(2200);
  await page.mouse.move(1100, 700);
  await page.waitForTimeout(400);
  const max = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
  for (let y = 0; y < max + 350; y += 350) {
    await page.mouse.wheel(0, 350);
    await page.waitForTimeout(850);
  }
  await page.waitForTimeout(2000);
  for (let y = max; y > -350; y -= 350) {
    await page.mouse.wheel(0, -350);
    await page.waitForTimeout(850);
  }
  await page.waitForTimeout(2000);
  await page.screencast.stop();
  return "Recorded real wheel scrolling in both directions.";
};
