# Workspace security and regressions

Phase 2B.4.3.3 · 26 November 2026

## Authorization and data handling

The local launcher proves the browser is attached to project `demo-peerswap-chat-ui`, database `(default)`, Auth 9197, Firestore 8187, and Functions 5187 in `us-central1`. The application, proxy and emulators are owned by the disposable launch and bound to loopback. Isolated Chrome contexts retain the sandbox, HTTP and WebSocket route guards, and deny proxy. The existing launcher verifies Rules readback before synthetic authentication.

Verified correctness still derives from the signed callable response. Completion is reconciled only from the active owned enrollment record. Targeted cache invalidation preserves the viewer and generation fences. The receipt, nonce, quotas, path binding, released rubrics and transaction code were preserved. The review cache retains only scoped mistake metadata. The draft cache stores learner-authored source, bounds it to 12 entries of 12,000 characters and expires records seven days after saving. The application deletes the active owner’s records on observed sign-out, account switch or Learning erasure. Browser-local storage is readable to someone with device or origin access. The emulator profile is disposable.

The local Monaco workers use only app-origin assets and contain language services for HTML and CSS. SQLite and HTML/CSS isolation retain their Phase 2B.4.3.2 boundaries. Screenshots show the verified styling with option text masked. The test-only multi-question fixture is separate from the released inventory and the real emulator-backed assertions.

## Verified rules and callables

Six independent callable cases and two Rules cases passed in the local staging run. They covered authorization and eligibility, forged score and release IDs, duplicate and lost-response receipts, archived grading, requirement enforcement, ownership, quotas, synthetic erasure, bounded reads and client write denial. Counts exclude the callable parent wrapper. [Implementation report](PHASE_2B4_3_3_WORKSPACE_STABILIZATION_REPORT.md)

## Regression results

| Suite | Independent passes |
| --- | ---: |
| Application units for authored assessment contracts, the full inventory, persistence behavior, 3D geometry, SQL, scoped local drafts and audio | 33 |
| Functions units for eligibility, grading, signed attempts, progress and immutable release digest checks | 7 |
| Authenticated callable HTTP cases | 6 |
| Firestore Rules | 2 |
| Authenticated Chrome behavior, including two new P0 cases, immersive workspace, 3D and CSS fallback, Journey, three persistence cases, Discovery, chat consent and rollback | 11 |
| Synthetic multi-question browser case exercising a stale reply and a required action | 1 |
| Controlled authenticated browser benchmark across five synthetic accounts | 1 |
| Total | 61 |

The accessibility check passed the scoped WCAG 2 A/AA and 2.1 AA axe scan in the feedback state. Browser tests distinguished red and green results, failures, audio mute and replay, form choice state, exact worker behavior, draft restoration, and account changes. [Containment report](evidence/phase2b4_3_3/chrome-containment.json) · [Owned loopback listeners and Rules match](evidence/phase2b4_3_3/loopback-ownership.json) · [Monaco workers](evidence/phase2b4_3_3/monaco-workers.json)

The production environment guard rejected emulator activation. The staged production and Functions builds passed. The private-answer marker scan checked **775 generated artifacts** and located the marker only in Functions. A separate named chunk and marker check found no immersive workspace, Monaco, SQLite, synthetic fixture or Journey scene runtimes in production. Small generic helpers and localized interface strings are still present in shared chunks, while the default-off gates prevent use of the workspace there. No production Firebase was used. [Production gate evidence](evidence/phase2b4_3_3/production-gates.json)
