# Phase 3C · Local chats workspace

## Entry and scope

The authenticated `/chats` route has conversations, incoming/outgoing requests and notifications. Dashboard, discovery and AI match cards share the same chat entry. In chat-emulator mode, real active profiles offer a free introduction, an existing pending request or their accepted conversation. The introduction screen checks the caller's inbox and pending requests for that peer even if the pair falls outside the sidebar window. It never accepts an opposite-direction request. Request and notification deep links can load an authorized request directly by ID. An accepted request opens the conversation after a fresh authoritative request read.

The existing profile route edits the caller's profile. Chats therefore presents a read-only peer profile dialog with the peer's saved name, skills and bio. The workspace reuses PeerSwap's light app shell, dark navigation, lime selection, existing Button/Textarea/Radix dialogs and Lucide icons. Initials, activity timestamps and skills come from stored data. No preview text is copied to an inbox or notification. No new UI dependency, backend operation, rule or index was introduced.

## Server integration

All mutations use the existing Firebase callable wrappers. Accept, reject, cancel, block/unblock, request-evidence reporting and owner notification dismissal remain independent actions. Current status comes from Firestore rather than historical operation receipts. Chat messages render as text nodes. Multiline Unicode input shares server normalization. Enter submits; Shift+Enter inserts a line. Failed sends retain the draft. The tab stores a pending action ID keyed by account, conversation and a digest of the normalized text, allowing a retry after an uncertain response. Draft text is held in component memory only. If session storage is unavailable, the mounted composer retains its action ID.

A single directory provider per relevant authenticated layout dynamically subscribes to owner inbox and participant-filtered request lists. Notifications subscribe on their tab. Selected conversations point-read the accepted parent and the caller's block projection and listen to the newest 50 messages. Older pages are server reads with exclusive sequence cursors. A message-ID map merges concurrent appends and prepends; the first visible message anchors prepends. Gaps between loaded windows can be filled explicitly. Local caching is never used to assert a successful send, read or fresh unread count. Account and conversation keys isolate state and unmount listeners. Profile query cache keys include the account. Private pair controls, operation receipts and ordinal rows are never queried.

## Initialization and read safety

Until the server confirms version 1 and through = target = lastSequence, the selected conversation displays preparation status. An active view runs at most four sequential initializer calls per attempt (32 historical rows per call). Explicit continuation is available for larger histories. Unmount, known block, lost auth/connection or error stops further batches. No global initializer exists.

The message viewport observes displayed bubbles and waits for scrolling to settle. It clips measurements to the actual scroll container, visible browser viewport and sticky header. A tall bubble requires covered vertical slices across its full height. A focused, visible, online conversation with synchronized snapshots and no open dialog/menu is required. Starting at the highest confirmed cursor, the controller traverses consecutive displayed sequences only and chooses the last incoming message. An own-only prefix, gap or background fetch cannot generate a read. One in-flight acknowledgment uses the exact conversation ID, message ID, sequence and stable action ID. Later server cursors win over an older response. The peer's server readSequence determines outgoing read indicators. Notification dismissal never advances it.

## Local preview

Use Node 22 for Functions, the repository-supported Node 24 frontend runtime and Java for Firestore. Launch the compiled Functions under the existing `firebase.chat-test.json` configuration with project `demo-peerswap-chat-ui`, loopback Auth 9197, Firestore 8187 and Functions 5187. Set `CHAT_REQUESTS_EMULATOR_ENABLED=true` in the emulator process. Launch Vite on loopback with **both** `VITE_FIREBASE_EMULATORS=true` and `VITE_CHAT_WORKSPACE=true`. The verified preview port was 3017. Sign in with a disposable local account. The standard emulator setup continues using its existing project/ports. Production builds eliminate the development gate and retain existing exchange entry points. Calendar, legacy sessions, payments and weekly counters retain their existing behavior. There was no deployment.

## Files changed by Phase 3C

- Route and generated registration: `src/routes/chats.tsx`, `src/routeTree.gen.ts`.
- Navigation and discovery: `src/components/AppHeader.tsx`, `src/components/MatchCard.tsx`.
- Chat components and state: `src/components/chat/Conversation.tsx`, `Consent.tsx`, `Peer.tsx`, `directory.tsx`, `data.ts`, `actions.ts`, `useDisplayRead.ts`, `chat.css` (all in that directory).
- Shared integration: `src/lib/firebase.ts`, `src/lib/firebase-environment.ts`, `src/lib/chat-visibility.ts`.
- Verification: `test/chat-workspace.unit.test.mjs`, `e2e/chat-workspace.browser.mjs`, `e2e/artifacts/phase3c/desktop.png`, `e2e/artifacts/phase3c/mobile.png`.
- Reports: this file, [UI QA](PHASE_3C_UI_QA_REPORT.md), [Phase 3D handoff](PHASE_3C_PHASE_3D_HANDOFF.md). Offline preparation regenerated the existing local Functions build from unchanged backend sources.

Scope limits: sidebar inbox, request lists and notifications show bounded windows of 50. The conversation itself has older-message pagination. Out-of-window conversations and pending requests remain reachable via peer discovery or a direct authorized link. No historical notification archive UI, device delivery claim, push channel or lesson/economy flow is included.
