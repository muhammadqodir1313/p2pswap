async (page) => {
  const results = [];
  const check = (condition, label) => {
    if (!condition) throw new Error(label);
    results.push(label);
  };
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("http://127.0.0.1:3001/signup");
  check(
    await page.evaluate(async () => {
      const path = "/src/lib/firebase.ts";
      const { app, emulatorSettings } = await import(path);
      return app.options.projectId === "demo-peerswap" && emulatorSettings?.host === "127.0.0.1";
    }),
    "Guarded local Auth emulator",
  );
  const email = "cli-recovery-" + Date.now() + "@peerswap.test";
  const secret = crypto.randomUUID() + "aA9!";
  const nextSecret = crypto.randomUUID() + "aA9!";
  await page.locator("#firstName").fill("Tiklash");
  await page.locator("#lastName").fill("Sinov");
  await page.locator("#email").fill(email);
  await page.locator("#password").fill(secret);
  await page.locator("#password").press("Enter");
  await page.waitForURL("**/onboarding");
  await page.getByRole("button", { name: "Hozircha o‘tkazib yuborish", exact: true }).click();
  await page.waitForURL("**/dashboard");
  check(true, "Signup and onboarding skip work");
  await page.getByRole("button", { name: "Chiqish", exact: true }).click();
  await page.goto("http://127.0.0.1:3001/login");
  await page.getByRole("link", { name: "Parolni unutdingizmi?" }).click();
  check(page.url().endsWith("/forgot-password"), "Login recovery link works");
  await page.locator("button[type=submit]").click();
  check(
    (await page.getByRole("alert").textContent()) === "Bu maydonni to‘ldiring.",
    "Empty email validation is Uzbek",
  );
  await page.locator("#email").fill("invalid");
  await page.locator("#email").press("Enter");
  await page.waitForFunction(
    () =>
      document.querySelector("[role=alert]")?.textContent ===
      "Elektron pochta manzilini to‘g‘ri kiriting.",
  );
  check(
    (await page.getByRole("alert").textContent()) === "Elektron pochta manzilini to‘g‘ri kiriting.",
    "Malformed email validation is Uzbek",
  );
  await page.locator("#email").fill(email);
  await page.locator("#email").press("Enter");
  await page.waitForFunction(() =>
    document.querySelector("[role=status]")?.textContent.includes("Agar ushbu email"),
  );
  const registered = await page.getByRole("status").textContent();
  await page.locator("#email").fill("unknown-" + Date.now() + "@peerswap.test");
  await page.locator("#email").press("Enter");
  await page.waitForFunction(() =>
    document.querySelector("[role=status]")?.textContent.includes("Agar ushbu email"),
  );
  check(
    (await page.getByRole("status").textContent()) === registered,
    "Registered/unregistered confirmation is identical",
  );
  const data = await (
    await page.request.get("http://127.0.0.1:9099/emulator/v1/projects/demo-peerswap/oobCodes")
  ).json();
  const action = data.oobCodes
    .filter((item) => item.email === email && item.requestType === "PASSWORD_RESET")
    .at(-1);
  check(Boolean(action), "Emulator generated a reset action");
  const outcome = await page.evaluate(
    async ({ code, nextSecret }) => {
      const path = "/src/lib/firebase.ts";
      const sdkPath = "/node_modules/.vite/deps/firebase_auth.js";
      const { auth } = await import(path);
      const sdk = await import(sdkPath);
      const invalid = await sdk.verifyPasswordResetCode(auth, "invalid-local-code").then(
        () => false,
        (err) => err.code === "auth/invalid-action-code",
      );
      await sdk.verifyPasswordResetCode(auth, code);
      await sdk.confirmPasswordReset(auth, code, nextSecret);
      const reused = await sdk.verifyPasswordResetCode(auth, code).then(
        () => false,
        (err) => err.code === "auth/invalid-action-code",
      );
      return { invalid, reused };
    },
    { code: action.oobCode, nextSecret },
  );
  check(
    outcome.invalid && outcome.reused,
    "Real emulator completion succeeds; invalid/reused codes fail",
  );
  await page.getByRole("link", { name: "Kirish sahifasiga qaytish" }).click();
  await page.locator("#password").waitFor();
  await page.locator("#email").fill(email);
  await page.locator("#password").fill(secret);
  await page.locator("#password").press("Enter");
  await page.locator("[data-sonner-toast]").waitFor();
  check(page.url().endsWith("/login"), "Old password cannot log in");
  await page.locator("button[type=submit]").waitFor({ state: "visible" });
  await page.waitForFunction(() => !document.querySelector("button[type=submit]").disabled);
  await page.locator("#password").fill(nextSecret);
  await page.locator("#password").press("Enter");
  await page.waitForURL("**/dashboard");
  check(true, "New password logs in through real UI");
  await page.getByRole("button", { name: "Chiqish", exact: true }).click();
  return { passed: results, productionTouched: false };
};
