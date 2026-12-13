// Test-runner preload: keep emulator-generated reset secrets out of CLI/debug logs.
if (!process.argv.includes("demo-peerswap")) throw new Error("Local demo emulator only.");
const { EmulatorLogger } = require("../node_modules/firebase-tools/lib/emulator/emulatorLogger.js");
const log = EmulatorLogger.prototype.log;
EmulatorLogger.prototype.log = function (type, text, data) {
  return log.call(
    this,
    type,
    typeof text === "string"
      ? text.replace(/([?&](?:oobCode|newPassword)=)[^&\s]+/gi, "$1[REDACTED]")
      : text,
    data,
  );
};
