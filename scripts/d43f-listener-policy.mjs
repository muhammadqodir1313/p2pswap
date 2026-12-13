import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";

export const JAR_SHA256 = "9b6498b7f62714d67f48f59b3818883cd682dbcd46b9f59511de81c97bb5166c";
export const FIXED_PORTS = [8487, 8488, 9487];

// F-only policy. The old D4/D43D/D43E policies are never changed or imported here.
export function validateSnapshot(snapshot, expected) {
  assert.equal(snapshot.jarSha256, JAR_SHA256, "Pinned JAR hash mismatch");
  assert.equal(snapshot.javaSha256, expected.javaSha256, "Java executable hash mismatch");
  assert.ok(snapshot.executableMatches && snapshot.argumentsMatch, "Java invocation mismatch");
  const roots = snapshot.processes.filter((p) => p.pid === expected.pid);
  assert.equal(roots.length, 1, "Wrong Java PID");
  const root = roots[0];
  assert.equal(root.name.toLowerCase(), "java.exe", "Wrong Java executable");
  assert.equal(root.parentPid, expected.parentPid, "Wrong Java parent");
  const created = Date.parse(root.createdUtc);
  assert.ok(
    Number.isFinite(created) &&
      created >= expected.spawnBefore - 1000 &&
      created <= expected.spawnAfter + 1000,
    "Java creation time mismatch",
  );
  assert.equal(
    new Set(snapshot.processes.map((p) => p.pid)).size,
    snapshot.processes.length,
    "Duplicate PID",
  );
  const reached = new Set([expected.pid]);
  for (let i = 0; i < snapshot.processes.length; i++)
    for (const p of snapshot.processes) if (reached.has(p.parentPid)) reached.add(p.pid);
  for (const p of snapshot.processes) {
    assert.equal(p.sameOwnerAsInspector, true, "Unknown process ownership");
    assert.ok(reached.has(p.pid), "Unverified process subtree");
    assert.ok(Date.parse(p.createdUtc) >= created, "Stale descendant identity");
  }
  assert.equal(snapshot.listeners.length, 4, "Exactly four listeners required");
  for (const socket of snapshot.listeners) {
    assert.equal(socket.LocalAddress, "127.0.0.1", "Non-approved bind address");
    assert.equal(socket.OwningProcess, expected.pid, "Unexpected descendant or foreign listener");
    assert.equal(socket.State, "Listen", "Unexpected socket state");
    assert.ok(
      Number.isInteger(socket.LocalPort) && socket.LocalPort > 0 && socket.LocalPort <= 65535,
      "Invalid port",
    );
  }
  const ports = snapshot.listeners.map((s) => s.LocalPort);
  assert.equal(new Set(ports).size, 4, "Duplicate listener port");
  for (const port of FIXED_PORTS) assert.ok(ports.includes(port), `Missing fixed listener ${port}`);
  const dynamic = ports.filter((p) => !FIXED_PORTS.includes(p));
  assert.equal(dynamic.length, 1, "Exactly one internal port required");
  return {
    dynamicPort: dynamic[0],
    rootCreatedUtc: root.createdUtc,
    ports: ports.sort((a, b) => a - b),
  };
}

export function validateStableSnapshots(snapshots, expected) {
  assert.ok(snapshots.length >= 2, "Repeated snapshots required");
  const accepted = snapshots.map((s) => validateSnapshot(s, expected));
  for (let i = 1; i < snapshots.length; i++) {
    assert.ok(
      Date.parse(snapshots[i].capturedUtc) > Date.parse(snapshots[i - 1].capturedUtc),
      "Snapshot time did not advance",
    );
    assert.deepEqual(accepted[i], accepted[0], "Listener set or process identity changed");
  }
  return accepted[0];
}

export function inspectOwned({ powershell, env, expected, java, jar, args }) {
  const config = Buffer.from(
    JSON.stringify({ pid: expected.pid, java, jar, args }),
    "utf8",
  ).toString("base64");
  const script = `
$ErrorActionPreference='Stop'
$cfg=[Text.Encoding]::UTF8.GetString([Convert]::FromBase64String('${config}')) | ConvertFrom-Json
$all=@(Get-CimInstance Win32_Process)
$root=$all | Where-Object {$_.ProcessId -eq $cfg.pid}
if (-not $root) {throw 'Spawned Java missing'}
$ids=@([uint32]$cfg.pid)
do {$next=@($all | Where-Object {$_.ParentProcessId -in $ids -and $_.ProcessId -notin $ids}); $ids+=@($next | ForEach-Object {$_.ProcessId})} while ($next.Count -gt 0)
$sid=[Security.Principal.WindowsIdentity]::GetCurrent().User.Value
$processes=@($all | Where-Object {$_.ProcessId -in $ids} | ForEach-Object {
  $owner=Invoke-CimMethod -InputObject $_ -MethodName GetOwnerSid
  [pscustomobject]@{pid=[int]$_.ProcessId; parentPid=[int]$_.ParentProcessId; name=$_.Name; createdUtc=$_.CreationDate.ToUniversalTime().ToString('o'); sameOwnerAsInspector=($owner.ReturnValue -eq 0 -and $owner.Sid -eq $sid)}
})
$argv=@([regex]::Matches($root.CommandLine, '"([^" ]*)"|(\\S+)') | ForEach-Object {if ($_.Groups[1].Success) {$_.Groups[1].Value} else {$_.Groups[2].Value}})
$matches=($argv.Count -eq ($cfg.args.Count + 1))
if ($matches) {
  $matches=([IO.Path]::GetFullPath($argv[0]) -ieq [IO.Path]::GetFullPath($cfg.java))
  for ($i=0; $i -lt $cfg.args.Count; $i++) {if ($argv[$i+1] -cne $cfg.args[$i]) {$matches=$false}}
}
$listeners=@(Get-NetTCPConnection -State Listen | Where-Object {$_.OwningProcess -in $ids} | ForEach-Object {[pscustomobject]@{LocalAddress=$_.LocalAddress; LocalPort=[int]$_.LocalPort; OwningProcess=[int]$_.OwningProcess; State=$_.State.ToString()}})
[pscustomobject]@{capturedUtc=[DateTime]::UtcNow.ToString('o'); processes=$processes; listeners=$listeners; executableMatches=([IO.Path]::GetFullPath($root.ExecutablePath) -ieq [IO.Path]::GetFullPath($cfg.java)); argumentsMatch=$matches; javaSha256=(Get-FileHash -LiteralPath $cfg.java -Algorithm SHA256).Hash.ToLowerInvariant(); jarSha256=(Get-FileHash -LiteralPath $cfg.jar -Algorithm SHA256).Hash.ToLowerInvariant()} | ConvertTo-Json -Depth 7 -Compress
`;
  const run = spawnSync(powershell, ["-NoProfile", "-NonInteractive", "-Command", script], {
    env,
    encoding: "utf8",
    windowsHide: true,
    timeout: 20000,
    maxBuffer: 512 * 1024,
  });
  assert.equal(run.status, 0, "Owned-process inspection failed");
  return JSON.parse(run.stdout);
}

// Only recorded same-owner descendants with the exact creation timestamp may be stopped.
// The Java root is terminated separately through the launcher's owned ChildProcess handle.
export function cleanupRecorded({ powershell, env, processes, pid, ports }) {
  const encoded = Buffer.from(JSON.stringify({ processes, pid, ports }), "utf8").toString("base64");
  const script = `
$ErrorActionPreference='Stop'
$cfg=[Text.Encoding]::UTF8.GetString([Convert]::FromBase64String('${encoded}')) | ConvertFrom-Json
$sid=[Security.Principal.WindowsIdentity]::GetCurrent().User.Value
foreach ($known in $cfg.processes) {
  if ($known.pid -eq $cfg.pid -or -not $known.sameOwnerAsInspector) {continue}
  $p=Get-CimInstance Win32_Process -Filter ('ProcessId='+$known.pid)
  if ($p -and $p.CreationDate.ToUniversalTime().ToString('o') -eq $known.createdUtc -and $p.ParentProcessId -eq $known.parentPid) {
    $owner=Invoke-CimMethod -InputObject $p -MethodName GetOwnerSid
    if ($owner.ReturnValue -eq 0 -and $owner.Sid -eq $sid) {Stop-Process -Id $known.pid -ErrorAction Stop}
  }
}
$ids=@($cfg.pid)+@($cfg.processes | ForEach-Object {$_.pid})
$remaining=@(Get-CimInstance Win32_Process | Where-Object {$_.ProcessId -in $ids} | ForEach-Object {[pscustomobject]@{pid=[int]$_.ProcessId; createdUtc=$_.CreationDate.ToUniversalTime().ToString('o')}})
$sockets=@(Get-NetTCPConnection -State Listen | Where-Object {$_.LocalPort -in $cfg.ports -or $_.OwningProcess -in $ids} | ForEach-Object {[pscustomobject]@{LocalAddress=$_.LocalAddress; LocalPort=[int]$_.LocalPort; OwningProcess=[int]$_.OwningProcess}})
[pscustomobject]@{capturedUtc=[DateTime]::UtcNow.ToString('o'); remainingProcesses=$remaining; remainingListeners=$sockets} | ConvertTo-Json -Depth 5 -Compress
`;
  const run = spawnSync(powershell, ["-NoProfile", "-NonInteractive", "-Command", script], {
    env,
    encoding: "utf8",
    windowsHide: true,
    timeout: 20000,
    maxBuffer: 512 * 1024,
  });
  assert.equal(run.status, 0, "Cleanup inspection failed");
  return JSON.parse(run.stdout);
}
