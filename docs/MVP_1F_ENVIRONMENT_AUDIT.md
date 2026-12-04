# MVP-1F local environment audit, before implementation

> 2026-11-12 identity-update note: the environment and original audit below are historical. Current operational names and new evidence are documented in MVP_1F_DEMO_IDENTITY_UPDATE.md; original namespace, security boundaries and public-beta NO-GO remain unchanged.

HEAD f3c49b2 with existing uncommitted implementation preserved. Frontend requires Node >=24.12; Functions requires Node 22. Installed cached Node binaries and Playwright are available. Existing dev/start scripts bind 0.0.0.0 and must not be used for this demo. Existing chat tests use 8187/9197/5187 and demo-peerswap-chat-ui, so they must remain separate.

Frontend emulator selection currently hardcodes the test namespace. The backend already requires demo-peerswap-chat-* plus a loopback Firestore host and CHAT_REQUESTS_EMULATOR_ENABLED. Plan an additional explicit development-only demoday selector within that approved prefix, without changing real Firebase config or backend gates. The emulator intentionally uses (default), while the real named database remains unchanged.

Use demo-peerswap-chat-demoday, isolated loopback ports 8287/9297/5287 and frontend 3000. Check namespace emptiness before claiming it. Do not reset existing projects. Required artifacts are installed Firebase binaries/JAR, Java, Node 22/24, built Functions and Playwright Chromium. Installation/download is not part of startup.

Authentication/profiles must use the real existing provisionProfile implementation and owner-authorized profile writes, preserving initial allocation. Keep generated credentials outside the repo, encrypted with Windows user DPAPI. Preparation and read-only health must be separate. Existing conversation state must produce a clean-request warning/failure rather than deletion.

The active landing/auth/MVP modules have no required Google Fonts import in inspected styles; arbitrary remote URLs and legacy Supabase defaults still exist elsewhere. Source inspection alone cannot prove offline operation. Browser certification must block and record external HTTP/HTTPS and WebSockets. Subprocesses also receive an unused proxy and isolated credential/config paths. This is not Windows firewall or network-adapter certification. Production Workers/deploy configuration will remain unchanged.
