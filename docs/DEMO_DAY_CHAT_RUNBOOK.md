# PeerSwap — Demo Day Chat Runbook

Use the host Windows laptop and [the loopback demo](http://127.0.0.1:3000/login). The PowerShell commands below assume you are in `D:\for_work\taqdimotlar\p2pswap`. Use the same Windows account that created the synthetic fixtures. Project `demo-peerswap-chat-demoday-overnightshow` is reserved for the presentation. The separate rehearsal `demo-peerswap-chat-demoday-overnightqa1` contains the completed conversation.

## Start the two windows

If the labeled A and B windows are already open and working, use them. Otherwise start the services in Terminal A and wait for `Ready:`.

```powershell
Set-Location -LiteralPath 'D:\for_work\taqdimotlar\p2pswap'
$env:DEMO_PROJECT = 'demo-peerswap-chat-demoday-overnightshow'
& "$env:TEMP/peerswap-node24/node_modules/node/bin/node.exe" scripts/demo-day-rehearsal.mjs --serve
```

Open Terminal B, prepare the synthetic fixtures if this is the first startup in this namespace, and open the independent sessions. The `--continue` command works for both a prepared clean demo and an existing accepted conversation.

```powershell
Set-Location -LiteralPath 'D:\for_work\taqdimotlar\p2pswap'
$env:DEMO_PROJECT = 'demo-peerswap-chat-demoday-overnightshow'
$demoNode = "$env:TEMP/peerswap-node24/node_modules/node/bin/node.exe"
& $demoNode scripts/demo-prepare.mjs  # first run in a clean namespace only
& $demoNode scripts/demo-check.mjs
& $demoNode scripts/demo-start.mjs --browser-only --continue
```

The launcher uses the existing Java runtime, cached Firestore emulator 1.22.0, local Node 22 for Functions, Node 24 for Vite/QA and installed Playwright Chromium. It compiles Functions from source in a disposable workspace. If another compatible runtime is installed in a different directory, set `DEMO_NODE22`, `DEMO_NODE24` or `JAVA_HOME` in the operator shell to the corresponding local executable or JDK path. This workflow uses no cloud login.

| Service | Local target |
| --- | --- |
| Browser | `http://127.0.0.1:3000` |
| Auth | `127.0.0.1:9297` |
| Firestore | `127.0.0.1:8287`, `(default)` within the chosen demo project |
| Functions | `127.0.0.1:5287`, `us-central1` emulator routing |

The launcher sets `VITE_FIREBASE_EMULATORS=true`, `VITE_CHAT_WORKSPACE=true` and `VITE_LOCAL_DEMO_PROJECT` to the selected project in its child environment. Functions use the same demo project, a loopback Firestore address and the emulator-only chat gate. Use the designated browser windows with the browser network guard. LAN addresses and regular Vite startup use a different environment.

- **A — Abdullajonov Muhammadqodir** teaches SQL and Excel, and wants to learn React.
- **B — Baxodirov Javlonbek** teaches React and frontend development, and wants to learn SQL.

These are local synthetic accounts. The launcher signs in using the current Windows user’s DPAPI-protected vault. Keep the vault, browser storage and emulator Auth exports private. Use email/password emulator sign-in through the launcher.

## Demonstrate

1. In A, open **Hamkorlar**, search for **React**, and open B’s profile. Use **O‘zbekcha** and **Ilg‘or** filters if wanted.
2. Click **Chat qilish**, enter a short introduction and send. Point out **Javob kutilmoqda**.
3. Switch to B, open **Bildirishnomalar**, find the introduction and click **Qabul qilish**. The accepted thread contains the introduction at the top. In A, open the conversation from Chats or its request card.
4. With B on the chat list, send `SQL bo‘yicha yordam bera olaman 👋` as A. Show B’s unread badge, open the row and point out **O‘qildi** in A. From B send `Rahmat! React bilan boshlaymiz 😊`.
5. Reload a thread to show the stored conversation. In A, open **Suhbat amallari** and choose **Bloklash**. Show the disabled composer. A send attempted as B is rejected by the backend. Use **Blokdan chiqarish** in A after the demo if continuing the same conversation.

## Recover without resetting data

- **Port conflict:** Identify the listener before stopping a service. Reuse it only if `demo-check.mjs` verifies the exact project and bindings. A port owner you cannot identify is a stop condition. Keep the launcher on its loopback origin.
- **Fixtures missing:** Run `demo-prepare.mjs` in the selected prepared, clean namespace. An existing accepted thread should use `--continue` for the browser. If the pair is blocked, use the actual unblock UI in an existing session or launch a new, unused presentation namespace. Selecting a new suffix keeps the previous data intact.
- **Snapshot before changes:** In Terminal B with the same `DEMO_PROJECT`, run `& $demoNode scripts/demo-backup.mjs`. Wait for `PASS local Auth/Firestore snapshot saved outside the repository.` Inspect `backup-output.txt` in the active launch’s artifact directory if the managed save fails. A partial or unfinished snapshot does not replace the last successful one.
- **Restart:** Close the browser windows, then press `Ctrl+C` in Terminal A. The managed launcher snapshots before shutting down its owned process trees. If the backup fails and services remain running, fix the reported problem or save from Terminal B before retrying. Relaunch `--serve` with the same project to import the verified matching export. Then run `demo-check.mjs` and launch the browsers with `--browser-only --continue`.
- **New clean introduction:** Stop and save the active launcher first. Choose a new unused lowercase suffix in both terminals and run preparation. Retries in an accepted chat open that conversation again. There is no reset step.
- **Fallback:** Start `--serve` with `demo-peerswap-chat-demoday-overnightqa1` and use `--browser-only --continue` to show the saved conversation. If the emulator cannot start, show the [verified rehearsal captures](../e2e/artifacts/demo-day-chat/overnightqa1/) and describe them as a recorded emulator test. The [Uzbek presentation script](DEMO_DAY_PRESENTATION_SCRIPT_UZ.md) can be used with either format.
