import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";

// Output only the owned process subtree; never retain command lines, account names or environment.
export function collectListenerEvidence({ powershell, env, pid, parentPid, ports }) {
  assert.ok(Number.isSafeInteger(pid) && pid > 0);
  assert.ok(Number.isSafeInteger(parentPid) && parentPid > 0);
  const command = `
$ErrorActionPreference = 'Stop'
$all = @(Get-CimInstance Win32_Process)
$root = $all | Where-Object { $_.ProcessId -eq ${pid} }
if (-not $root -or $root.ParentProcessId -ne ${parentPid}) { throw 'Owned Java parent identity not established' }
$ids = @([uint32]${pid})
do {
  $next = @($all | Where-Object { $_.ParentProcessId -in $ids -and $_.ProcessId -notin $ids })
  $ids += @($next | ForEach-Object { $_.ProcessId })
} while ($next.Count -gt 0)
$ownerSid = [System.Security.Principal.WindowsIdentity]::GetCurrent().User.Value
$processes = @($all | Where-Object { $_.ProcessId -in $ids } | ForEach-Object {
  $owner = Invoke-CimMethod -InputObject $_ -MethodName GetOwnerSid
  [pscustomobject]@{ pid=[int]$_.ProcessId; parentPid=[int]$_.ParentProcessId; name=$_.Name; createdUtc=$_.CreationDate.ToUniversalTime().ToString('o'); sameOwnerAsInspector=($owner.ReturnValue -eq 0 -and $owner.Sid -eq $ownerSid) }
})
$listeners = @(Get-NetTCPConnection -State Listen | Where-Object { $_.OwningProcess -in $ids } | ForEach-Object {
  [pscustomobject]@{ LocalAddress=$_.LocalAddress; LocalPort=[int]$_.LocalPort; OwningProcess=[int]$_.OwningProcess; State=$_.State.ToString() }
})
[pscustomobject]@{ capturedUtc=[DateTime]::UtcNow.ToString('o'); processes=$processes; listeners=$listeners } | ConvertTo-Json -Depth 6 -Compress
`;
  const run = spawnSync(powershell, ["-NoProfile", "-NonInteractive", "-Command", command], {
    env,
    encoding: "utf8",
    windowsHide: true,
    timeout: 15000,
    maxBuffer: 256 * 1024,
  });
  assert.equal(run.status, 0, "Owned listener inspection failed; refuse startup");
  const result = JSON.parse(run.stdout);
  result.listeners = result.listeners.map((s) => ({
    ...s,
    addressExpected: ["127.0.0.1", "::1"].includes(s.LocalAddress),
    portExpected: ports.includes(s.LocalPort),
    classification:
      ["127.0.0.1", "::1"].includes(s.LocalAddress) && ports.includes(s.LocalPort)
        ? "expected"
        : "unexpected",
  }));
  return result;
}

export function sanitizedStartup(text, workspace) {
  return text
    .replaceAll(workspace, "<disposable-workspace>")
    .replace(/file:\/[^)\s]+\.jar/g, "file:<cached-emulator.jar>")
    .replace(/Bearer\s+\S+/gi, "Bearer <redacted>")
    .replace(/(token|password|secret|authorization)\s*[:=]\s*\S+/gi, "$1=<redacted>");
}
