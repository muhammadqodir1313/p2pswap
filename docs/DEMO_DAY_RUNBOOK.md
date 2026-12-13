# PeerSwap local Demo Day operator runbook

Windows, one laptop, two independent Playwright Chromium contexts. This is local emulation, not public-beta authorization. Active certified namespace is `demo-peerswap-chat-demoday-final`. Base `demo-peerswap-chat-demoday` and `demo-peerswap-chat-demoday-certified` were used for bootstrap/recovery testing and its data was preserved in outside-repository snapshots.

## Prerequisites and actual commands

Use installed dependencies, cached Firestore emulator JAR, Playwright Chromium, Java, Node 24 frontend and Node 22 Functions. No script installs dependencies. On this laptop the verified runtime paths are below. Adjust them to installed equivalents on another laptop, then rerun checks.

```powershell
Set-Location D:\for_work\taqdimotlar\p2pswap
$env:PATH="$env:TEMP/peerswap-node24/node_modules/node/bin;$env:PATH"
$env:DEMO_NODE22="$env:TEMP/peerswap-node22/node_modules/node/bin/node.exe"
$env:JAVA_HOME='C:/Program Files/JetBrains/PyCharm 2026.2.3/jbr'
$env:DEMO_PROJECT='demo-peerswap-chat-demoday-final'
npm run demo:start -- --services-only
```

That terminal stays open. It owns only its newly spawned process trees. In another PowerShell with the same Node PATH and DEMO_PROJECT:

```powershell
npm run demo:prepare
npm run demo:check
npm run demo:start -- --browser-only
```

For a fresh namespace, `npm run demo:start` combines owned services, preparation, health and two headed browser contexts. For existing matching services use `--browser-only`. Neither option takes over occupied ports. For an already accepted request use `npm run demo:start -- --browser-only --continue` to log into the two existing accounts without pretending the request scene is clean. Default preparation deliberately refuses prior request history. `npm run demo:certify` executes the externally blocked browser journey on a clean namespace and naturally leaves an accepted conversation.

After certification, choose continuation or explicitly prepare a new unused suffix, such as `demo-peerswap-chat-demoday-live`, before the presentation. Stop/export the current services first, set DEMO_PROJECT consistently in every terminal, then start. New namespace setup checks Auth and Firestore emptiness before claiming it. It never deletes or resets previous projects. Do not switch namespaces mid-pitch or automatically reset on a failure.

Ports are frontend 3000, Auth 9297, Firestore 8287, Functions 5287, Hub 4417 and emulator logging 4517, all loopback. Firestore uses the intentionally isolated `(default)` database. The production named-database config is unchanged. The existing service tests retain their separate 8187/9197/5187 environment and namespace. Required flags are generated only for child demo processes: VITE_FIREBASE_EMULATORS=true, VITE_CHAT_WORKSPACE=true, VITE_LOCAL_DEMO_PROJECT=DEMO_PROJECT, CHAT_REQUESTS_EMULATOR_ENABLED=true and matching emulator host/project settings. Conflicting inherited host/project/database variables fail closed.

## Accounts and credentials

Identity labels updated on 2026-11-12. Canonical fixture names now drive preparation, validation, automation and launcher labels (`User A — Abdullajonov Muhammadqodir`, `User B — Baxodirov Javlonbek`). Existing encrypted vault metadata may retain old labels; the loader resolves current labels in memory without rewriting the vault or passwords.

Existing accounts are never silently renamed by normal preparation. After reviewing the target and explicitly approving the operation, use the separate command with the same verified environment:

```powershell
$env:DEMO_PROJECT='demo-peerswap-chat-demoday-final'
npm run demo:identity -- --confirm=demo-peerswap-chat-demoday-final
```

This validates both exact synthetic emails, Auth/profile ownership, approved old/current names and skills; backs up the namespace; then updates only profile first_name/last_name and Auth displayName using each owner's SDK. It refuses missing/ambiguous/unexpected identities. It never creates accounts, provisions profiles, resets data or repairs historical name snapshots. A partial failure prints the exact current name fields: review the saved snapshot and rerun the same confirmed name-only command after resolving the cause. Do not import an old snapshot over newer chat history merely to undo a label.

A is Abdullajonov Muhammadqodir, `aziz@peerswap-demo.example.test`, offers SQL (intermediate) and Excel (advanced), wants React and Frontend Development. B is Baxodirov Javlonbek, `madina@peerswap-demo.example.test`, offers React and Frontend Development (advanced), wants SQL. Both use the existing `O'zbekcha` language value.

Passwords are generated locally and Windows-user DPAPI-encrypted in `%LOCALAPPDATA%/PeerSwap-local-demo/<project>.json`, outside the repository. They are not printed, committed, embedded in fixtures, screenshots or reports. The launcher decrypts only in memory to fill masked login fields. Manual fallback uses two separate browser profiles/incognito containers, not two tabs sharing the same storage:

```powershell
npm run demo:credentials -- A
npm run demo:credentials -- A --copy-password
# Paste only into A's password field, then clear the clipboard.
npm run demo:credentials -- B --copy-password
```

Use separate Chrome/Edge profile directories or independently isolated browser containers. Ordinary two tabs share Firebase authentication and are unsuitable. Avoid Google sign-in and all real credentials. Closing context A must leave B signed in; the launcher has a `--browser-only --smoke` check for this. Existing profiles are verified, not overwritten. Missing profiles are created with the unchanged application provisioning function and owner-authorized metadata writes; initial allocation is preserved.

## Health and shutdown

`demo:check` is read-only with respect to user data. PASS checks service reachability, an unauthenticated callable boundary, frontend emulator binding, both local users/profiles, initial financial fields and no active block. It does not sign in or submit mutations; the certification test proves write paths. WARNING means existing pending/accepted/terminal request history and gives a continuation/fresh-namespace option. FAIL includes a remediation message. A health PASS is a precondition check, not a replacement for certification.

Run `npm run demo:backup` before a risky action or planned stop. It preserves full local Auth/Firestore state in a new timestamped directory under the same outside-repo state folder and updates an owned export pointer. Snapshots include local Auth hashes and must be kept private. Never put exports in Git or slides. No snapshot is overwritten or deleted by these scripts. The launcher imports only a matching project/database marker under its owned export root.

Press Ctrl+C in the owning services/start terminal. The manager first saves a validated local snapshot, then stops only its own process trees. If backup fails it keeps services running and reports the problem. Closing both launched browser windows also requests safe shutdown. Browser-only mode closes its browsers but leaves services it did not start. Normal shutdown/export and subsequent import were verified. Forced termination or laptop power loss can lose changes since the last snapshot; back up before presenting and prevent sleep manually.

## Fast recovery checklist

| Failure | Safe action |
|---|---|
| Frontend fails | Keep emulators running. Inspect outside-repo frontend log. Restart only the verified frontend owner with the same demo flags, or export then restart the managed demo. |
| Emulator fails | Preserve logs and state. Restore the matching last snapshot through demo:start; do not reset any project. |
| Port conflict | Identify the exact local owner. Stop only an authorized process. The launcher refuses occupied ports. Never kill all Node/Java processes. |
| Wrong project/database | Stop before login. Match DEMO_PROJECT across terminals; remove only conflicting local-session overrides after review. Frontend binding is verified before credentials are entered. |
| Authentication fails | Use the DPAPI credentials for the selected namespace. Do not change/reset a real password. Restore the local snapshot/credential pair or choose a new namespace explicitly. |
| Missing/edited profile | Preparation can recover a missing clean owned profile through existing provisioning. Differing existing profiles require manual review; they are not silently reset. |
| Pending request | Show its canonical pending state. Use the sender's existing cancel action only when that is the intended scene. Preparation never deletes it. |
| Accepted conversation | Use --continue and demonstrate chat, or use clearly labelled screenshots for the request scene. A clean future pitch needs a new explicitly selected namespace. |
| Duplicate request | Follow the existing request/conversation action. Do not submit artificial replacements or delete records. |
| Sessions mixed | Close the contaminated browser context and relaunch isolated contexts; separate tabs are insufficient. |
| Message delayed | Check loopback health, active conversation and retry feedback. Reuse the current retry action to preserve operation identity. |
| External dependency | Stop certification, review the recorded origin and use screenshots as backup. Do not silently enable internet access. |
| Sleep/restart | Restore matching snapshot, verify health and log in separately. Run the complete rehearsal before presenting. |

## Offline verification and screenshot fallback

Certification permits loopback and blocks/records browser external HTTP/HTTPS and non-Vite WebSockets. Child processes use a dead proxy and isolated credential/config paths. The installed Firebase CLI export proxy transport ignored NO_PROXY, so backup uses its documented installed emulator export contract through direct loopback fetch. No Windows firewall or network-adapter setting was changed. This is browser-restricted certification plus constrained subprocesses, not full OS offline certification. For a manual machine-offline check, the operator may disconnect Wi-Fi/Ethernet after assets/emulators are prepared, then repeat the same health/journey; that physical check was not automated.

Current-name synthetic images are under e2e/artifacts/demoday-identity-update: 01 Discover, 02 Partner, 03 Introduction, 04 Notification, 05 Accepted conversation, 06 Realtime exchange. They are generated in a separate fresh identity namespace, without erasing the existing accepted conversation. The original e2e/artifacts/demoday evidence remains historical and unchanged. If live recovery takes more than 5–10 seconds, explicitly say that screenshots show the previously verified local flow. Never imply screenshots are live.


