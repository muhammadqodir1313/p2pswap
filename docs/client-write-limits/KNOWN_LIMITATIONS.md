# Client write limits: known limitations

- Reporting needs the `reportUser` callable. Where it is not deployed, the user sees an error.
- Deploy the callable and the client before the Rules, or older clients lose their fallback early.
- `feedback` and `ai_recommendations` are bounded in size, but not in the number of documents.
- `test/stage1-containment.emulator.mjs` was updated but not run; it needs its own pinned runner.
- The report dialog was not exercised in a browser.
