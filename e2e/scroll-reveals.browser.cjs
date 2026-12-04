async (page) => {
  const results = [];
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  const check = (condition, label) => {
    if (!condition) throw new Error(label);
    results.push(label);
  };
  await page.addInitScript(() => {
    window.__reveals = [];
    window.__scrollListeners = new Set();
    const add = window.addEventListener;
    const remove = window.removeEventListener;
    window.addEventListener = function (type, listener, options) {
      if (type === "scroll") window.__scrollListeners.add(listener);
      return add.call(this, type, listener, options);
    };
    window.removeEventListener = function (type, listener, options) {
      if (type === "scroll") window.__scrollListeners.delete(listener);
      return remove.call(this, type, listener, options);
    };
    const animate = Element.prototype.animate;
    Element.prototype.animate = function (frames, options) {
      const animation = animate.call(this, frames, options);
      if (this.matches(".peer-section > *")) {
        const event = {
          group:
            this.parentElement.className +
            ":" +
            Array.from(this.parentElement.children).indexOf(this),
          from: frames[0].translate,
          duration: options.duration,
          delay: options.delay,
          y: scrollY,
        };
        window.__reveals.push(event);
        const sample = () => {
          const style = getComputedStyle(this);
          if (
            Number(animation.currentTime) > options.delay + 50 &&
            +style.opacity > 0.19 &&
            +style.opacity < 0.99
          ) {
            event.sample = { opacity: +style.opacity, translate: style.translate };
          } else if (animation.playState !== "finished" && animation.playState !== "idle") {
            requestAnimationFrame(sample);
          }
        };
        requestAnimationFrame(sample);
      }
      return animation;
    };
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("http://127.0.0.1:3000/");
  await page.waitForFunction(
    () => document.querySelector(".peer-landing")?.dataset.motionRunning === "true",
  );
  await page.waitForTimeout(800);
  const listenerCount = await page.evaluate(() => window.__scrollListeners.size);
  const first = page.locator(".peer-how > :first-child");
  const geometry = await first.evaluate((el) => {
    const rect = el.getBoundingClientRect();
    return { top: rect.top + scrollY, bottom: rect.bottom + scrollY };
  });
  const move = async (y, pause = 120) => {
    await page.evaluate((y) => scrollTo(0, y), Math.max(0, y));
    await page.evaluate(
      () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
    );
    await page.waitForTimeout(pause);
  };
  const count = () =>
    page.evaluate(
      () =>
        window.__reveals.filter(
          (e) => e.group.startsWith("peer-section peer-how") && e.group.endsWith(":0"),
        ).length,
    );
  const readable = () =>
    page.locator(".peer-section > *").evaluateAll((nodes) =>
      nodes.every((el) => {
        const style = getComputedStyle(el);
        return style.opacity === "1" && ["none", "0px", "0px 0px"].includes(style.translate);
      }),
    );

  // Real recording: wheel through the page and back, no animation seeking or freezing.
  await page.screencast.start({
    path: "e2e/artifacts/scroll/bidirectional.webm",
    size: { width: 1280, height: 800 },
    fps: 30,
  });
  await page.mouse.move(1100, 700);
  const max = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
  for (let cycle = 0; cycle < 3; cycle++) {
    for (let y = 0; y <= max + 250; y += 250) {
      await page.mouse.wheel(0, 250);
      await page.waitForTimeout(cycle === 0 ? 160 : 65);
    }
    await page.waitForTimeout(1850);
    for (let y = max; y >= -250; y -= 250) {
      await page.mouse.wheel(0, -250);
      await page.waitForTimeout(cycle === 0 ? 160 : 65);
    }
    await page.waitForTimeout(1850);
  }
  await page.screencast.stop();
  let events = await page.evaluate(() => window.__reveals);
  const firstEvents = events.filter(
    (e) => e.group.startsWith("peer-section peer-how") && e.group.endsWith(":0"),
  );
  check(
    firstEvents.filter((e) => e.from === "0 24px").length === 3,
    "Three downward re-entries, +24px",
  );
  check(
    firstEvents.filter((e) => e.from === "0 -24px").length === 3,
    "Three upward re-entries, -24px",
  );
  check(
    events.every((e) => e.duration === 1400 && e.delay <= 270 && e.delay % 90 === 0),
    "1400ms duration and capped 90ms stagger",
  );
  check(
    firstEvents.some(
      (e) => e.from === "0 24px" && e.sample?.opacity > 0.19 && e.sample.opacity < 0.99,
    ),
    "Observed interpolated downward fade/movement",
  );
  check(
    firstEvents.some(
      (e) => e.from === "0 -24px" && e.sample?.opacity > 0.19 && e.sample.opacity < 0.99,
    ),
    "Observed interpolated upward fade/movement",
  );
  check(await readable(), "All settled groups opaque and untransformed");

  // Boundary hysteresis, followed by direction reversal while an entrance is active.
  await move(geometry.bottom + 50, 1850);
  await move(geometry.bottom - 45, 50);
  const entered = await count();
  for (const y of [
    geometry.bottom - 44,
    geometry.bottom - 48,
    geometry.bottom - 43,
    geometry.bottom - 46,
  ])
    await move(y, 30);
  check((await count()) === entered, "Small boundary reversals do not restart visible content");
  await move(geometry.bottom - 100, 1850);
  check((await count()) === entered, "Reversing an active entrance keeps its playhead");
  await page.screenshot({ path: "e2e/artifacts/scroll/desktop.png" });
  for (const y of [0, max, 0, max, 100, max - 50, 0]) await move(y, 20);
  await page.waitForTimeout(1850);
  check(await readable(), "Rapid jumps leave no hidden content");
  const stepsTop = await page
    .locator(".peer-steps")
    .evaluate((el) => el.getBoundingClientRect().top + scrollY);
  await move(0, 1850);
  await move(stepsTop - 650, 30);
  await page
    .locator(".peer-step")
    .first()
    .evaluate((el) => el.focus({ preventScroll: true }));
  check(
    await page
      .locator(".peer-steps")
      .evaluate(
        (el) => getComputedStyle(el).opacity === "1" && getComputedStyle(el).translate === "none",
      ),
    "Keyboard focus immediately settles its animated group",
  );

  // Existing background remains the same node with its own uninterrupted playhead.
  await page.evaluate(() => (window.__stream = document.querySelector(".peer-light-stream")));
  const pulse = page.locator(".peer-stream-pulse").first();
  const offset = () => pulse.evaluate((el) => getComputedStyle(el).strokeDashoffset);
  const a = await offset();
  const streamDuration = await pulse.evaluate((el) =>
    parseFloat(getComputedStyle(el).animationDuration),
  );
  check(Math.abs(streamDuration - 8 / 0.7) < 0.01, "Stream runs at dedicated 70% speed");
  await move(max, 180);
  check(
    await page.evaluate(() => window.__stream === document.querySelector(".peer-light-stream")),
    "One unchanged stream node across scrolling",
  );
  check((await offset()) !== a, "Stream keeps animating independently");
  check(
    await page
      .locator(".peer-light-stream")
      .evaluate((el) => getComputedStyle(el).pointerEvents === "none"),
    "Background does not intercept clicks",
  );
  await page.locator(".peer-motion-toggle").click();
  await page.waitForTimeout(50);
  const paused = await offset();
  await move(0, 180);
  check((await offset()) === paused, "Pause survives scrolling");
  await page.locator(".peer-motion-toggle").click();
  await page.waitForTimeout(180);
  check((await offset()) !== paused, "Resume works");

  // Fragment load and browser history must not be changed by reveal initialization.
  await page.goto("http://127.0.0.1:3000/#faq");
  await page.waitForFunction(
    () => document.querySelector(".peer-landing")?.dataset.motionRunning === "true",
  );
  await page.waitForTimeout(1850);
  await page.waitForFunction(() =>
    [...document.querySelectorAll(".peer-section > *")].every((el) => {
      const style = getComputedStyle(el);
      return style.opacity === "1" && ["none", "0px", "0px 0px"].includes(style.translate);
    }),
  );
  check(
    await page.locator("#faq").evaluate((el) => Math.abs(el.getBoundingClientRect().top) < 250),
    "Direct FAQ fragment lands at its section",
  );
  check(await readable(), "Direct fragment remains readable");
  for (let i = 0; i < 3; i++) {
    const y = await page.evaluate(() => scrollY);
    // Trigger the actual router link without Playwright first scrolling a nonsticky
    // header into view, which would legitimately change the history scroll entry.
    await page.locator(".peer-login").evaluate((el) => el.click());
    await page.locator("#email").fill("scroll-check@example.invalid");
    await page.locator(".peer-motion-toggle").click();
    check(
      (await page.locator("#email").inputValue()) === "scroll-check@example.invalid",
      "Background control preserves form state " + i,
    );
    check(
      (await page.evaluate(() => window.__scrollListeners.size)) < listenerCount,
      "Landing scroll listener removed on navigation " + i,
    );
    await page.goBack();
    await page.waitForTimeout(1850);
    check(
      (await page.evaluate(() => window.__scrollListeners.size)) === listenerCount,
      "No listener accumulation after back " + i,
    );
    check(Math.abs((await page.evaluate(() => scrollY)) - y) < 3, "History restores scroll " + i);
    await page.goForward();
    await page.waitForTimeout(150);
    await page.goBack();
    await page.waitForTimeout(1850);
  }
  await page.locator(".peer-faq summary").first().focus();
  await page.keyboard.press("Enter");
  check(
    (await page.locator(".peer-faq details").first().getAttribute("open")) !== null,
    "FAQ keyboard control works",
  );
  await page.keyboard.press("Enter");

  // Live resize, mobile re-entry, zero mobile stagger and reduced-motion changes.
  for (const width of [390, 360, 768, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    await move(0, 1850);
    await page.evaluate(() => (window.__reveals = []));
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < height; y += 400) await move(y, 30);
    for (let y = height; y >= 0; y -= 400) await move(y, 30);
    await page.waitForTimeout(1850);
    events = await page.evaluate(() => window.__reveals);
    check(
      events.some((e) => e.from === "0 24px") && events.some((e) => e.from === "0 -24px"),
      "Both directions at width " + width,
    );
    if (width < 760)
      check(
        events.every((e) => e.delay === 0),
        "No mobile stagger at width " + width,
      );
    check(await readable(), "No stuck content after resize " + width);
    check(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      "No horizontal overflow at width " + width,
    );
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await move(0, 1850);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.evaluate(() => (window.__reveals = []));
  await move(2000, 1850);
  await move(0, 1850);
  check(
    await page.evaluate(() => window.__reveals.length === 0),
    "Reduced motion has no reveals or staggering",
  );
  check(await readable(), "Reduced motion immediately opaque/untransformed");
  await page.screenshot({ path: "e2e/artifacts/scroll/mobile-reduced.png" });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await move(2000, 1850);
  check(await readable(), "Motion can resume without stuck content");

  // Mutation/resize does not replace active controls or restart already-visible groups.
  await move(0, 1850);
  await first.evaluate((el) =>
    el.insertAdjacentHTML("beforeend", "<span data-qa-dynamic>QA dynamic text</span>"),
  );
  await page.waitForTimeout(200);
  await page.locator("[data-qa-dynamic]").evaluate((el) => el.remove());
  await page.waitForTimeout(200);
  await page.addInitScript(() => {
    Element.prototype.animate = () => {
      throw new Error("Injected animation failure");
    };
  });
  await page.reload();
  await move(1500, 1850);
  check(await readable(), "Throwing animation initialization leaves readable content");
  await page.addInitScript(() => {
    Element.prototype.animate = undefined;
  });
  await page.reload();
  await move(1500, 1850);
  check(await readable(), "Missing animation API leaves readable content");
  check(errors.length === 0, "No console errors or uncaught exceptions");
  return { passed: results, revealSample: firstEvents, errors };
};
