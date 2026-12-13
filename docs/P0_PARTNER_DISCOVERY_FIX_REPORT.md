# P0 Partner Discovery — investigation and remediation gate

Date: November 20, 2026 (Asia/Tashkent).

**Status: current deployed-policy blocker confirmed; no fix applied because Rules publication requires separate approval.** Fresh authorized read-only inspection establishes that the named database still lacks the owner-block read rule required by Discover. Actual profile eligibility and the per-account browser error were not inspected. A frontend bypass is neither appropriate nor implemented.

## 1. Reported reproduction and current environment

The founder reports Alo and Muhammadqodir cannot find each other at `http://192.168.1.93:3000/`. Neither account, password, token nor profile document was accessed during this investigation.

The existing host process on port 3000 is Vite, launched from this repository with `dev --port 3000 --host 0.0.0.0`. It was left running and was not restarted or reconfigured. Reading the served Firebase source through `http://127.0.0.1:3000/src/lib/firebase.ts` found no `VITE_FIREBASE_EMULATORS`, `VITE_CHAT_WORKSPACE`, `VITE_LOCAL_DEMO_PROJECT` or `VITE_D4_QA` entries in the served Vite environment. Only the relevant flags and public target identifiers were reported; no environment/key dump was made.

Configured non-emulator identity:

- Project: `beaming-multiplexer-qsmzh`.
- Database: `ai-studio-p2pswap-dd0d3ce1-74df-4783-ac3d-28766ee593b1`.
- `.firebaserc` labels this target `production`. Earlier reports describe it as a non-public development project. Its alias does not authorize live data access; it is treated as a remote target requiring care.
- `firebase.json` explicitly targets that named database, not `(default)`.
- `src/lib/firebase.ts` uses that configured database when emulator settings are absent. `firebase-environment.ts` refuses emulator mode on a LAN hostname; the loopback-only emulator environment cannot simply be opened from another device at this LAN address.

This differs from the passing Demo Day rehearsal's `demo-*` project, loopback emulator endpoints and `(default)` database. A local development URL is not proof of local Firebase services. Whether the two manual browser sessions have identical cached bundles, Firebase identity, valid Auth state and database routing has not been inspected.

## 2. Confirmed code contract

| Area                 | Exact owning source                                | Finding                                                                                                                                            |
| -------------------- | -------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| Route                | `src/routes/matches.tsx`                           | `productMode.chatFirst` selects `PartnerDiscovery`, not the legacy matcher                                                                         |
| Readiness            | `src/components/PartnerDiscovery.tsx`              | Requires signed-in user, settled Auth, no profile issue and onboarding not pending                                                                 |
| Directory query      | `src/lib/directory-data.ts:directoryPage`          | `profiles`, document-ID ascending, limit 24, exclusive `startAfter` cursor, server reads                                                           |
| Block query          | `src/lib/directory-data.ts:ownBlockedPeers`        | Own `profiles/{uid}/chat_blocks`, document-ID order, limit 50, up to 20 pages; permission errors propagate                                         |
| Render gate          | `PartnerDiscovery`                                 | Either directory **or block** query failure shows an alert/retry and prevents result rendering; no denied read is replaced with an empty block set |
| Filtering            | `src/lib/discovery.ts:filterDirectory`             | Excludes self, own blocked UIDs, inactive and demo profiles; no reciprocal matching requirement                                                    |
| Initial filters      | `PartnerDiscovery`                                 | Empty skill/language/level; local component state, no URL/localStorage filter restoration in this component                                        |
| Skill/language/level | `filterDirectory`                                  | Case-normalized offered-skill substring and exact language; level must match the same offered skill                                                |
| Provisioning         | `src/lib/profile-provisioning.ts:provisionProfile` | Document ID and `id` use `user.uid`; new profile active/non-demo, pending onboarding; existing profiles preserved                                  |
| Completion           | `src/routes/onboarding.tsx`                        | Owner update writes teaching/learning fields and onboarding status                                                                                 |
| Cache                | `PartnerDiscovery`                                 | Directory and block query keys include viewer UID; no explicit live subscription or interval in these query functions                              |
| Local Rules          | `firestore.rules`                                  | Signed-in profile reads; explicit owner-only bounded block reads; no client block writes                                                           |

No composite index is needed for these document-ID-only queries. No source evidence supports changing UID handling, requiring optional levels/languages by default, removing consent or bypassing block reads.

The supplied parser tolerates missing optional bio, languages and offered levels. It does not model a separate `private`/`visibility` field. No new visibility-field interpretation is invented in this investigation; private-profile semantics require an established contract before changing filtering or claiming coverage.

## 3. Confirmed current policy blocker

`docs/D4_3C_DEPLOYED_RULES_VERIFICATION.md` confirmed a deployed policy lacking any `chat_blocks` match. Parent profile read permissions do not authorize its subcollections. This makes even an empty owner block collection query return `permission-denied` while the profile directory itself can succeed.

The later API-backed verification on **November 17, 2026** recorded:

- Release: `projects/beaming-multiplexer-qsmzh/releases/cloud.firestore/ai-studio-p2pswap-dd0d3ce1-74df-4783-ac3d-28766ee593b1`.
- Ruleset: `06efd019-b33e-4915-be78-e4f655588772`.
- Source SHA-256: `9dc33a89c183f579411e7059d37d3d2dfe803f6818d27e4e438d84a9d206f5a5`.
- Release last update then reported: October 16, 2026.

Owning evidence: `docs/evidence/d43g/active-release.json`, `active-source.rules`, `source-comparison.json` and `docs/D4_3G_RELEASE_PREPARATION_SECURITY_REVIEW.md`. These are existing records, **not a new remote read on November 20**. The earlier work prepared and tested a minimal candidate but did not authorize/publish it.

### Fresh authorized verification on November 20

The founder separately approved read-only deployed Rules inspection. The existing signed-in Chrome Console session was used to open the exact named database's Security/Rules URL and reload it. Passive response-body reads captured the successful Console-initiated named release request and its linked current Ruleset request. No API credentials, cookies, request headers or query-string keys were extracted. No user application tab, Firestore Data page, Auth account page, Rules Playground or publish control was used.

At **2026-11-20T16:14:36.981Z**, the active release still pointed to Ruleset `06efd019-b33e-4915-be78-e4f655588772`, with update time `2026-10-16T10:29:09.035687Z`. Its `firestore.rules` content was 11,706 UTF-8 bytes. Browser Web Crypto computed SHA-256 `9dc33a89c183f579411e7059d37d3d2dfe803f6818d27e4e438d84a9d206f5a5`, independently matching the existing archived bytes. The full retrieved source has **no `chat_blocks` match**, and retains default denial. The visible Console selected the starred October 16, 3:29 PM version and displayed the intended named database. No editing or publication occurred.

New sanitized evidence: `docs/evidence/p0-partner-discovery/deployed-policy-verification.json`. The fresh response hash matches existing `docs/evidence/d43g/active-source.rules`; no historical artifact was overwritten or presented as a newly retrieved file. The screenshot is visible in the Computer Use record; no separate PNG was saved.

**Confirmed root cause at the deployment/query contract boundary:** the active policy denies the mandatory `ownBlockedPeers()` owner-list read, and `PartnerDiscovery` refuses to show results when that dependency errors. This is sufficient to block any otherwise eligible signed-in viewer using this code and target, even when there are only two profiles. A change to names, optional fields, filters or pagination cannot grant the missing permission.

**Limits:** the actual browser/network failure for Alo or Muhammadqodir was not observed, and neither profile was read. Their eligibility, exact session identity, blocks and other possible independent issues remain unverified. Do not claim this inspection proves both accounts will discover each other after publication without a post-fix test.

## 4. Other concrete limitations, not established incident causes

- Filtering is limited to loaded pages; a partner after the first 24 profiles requires Load more. Existing copy says so. Do not claim a two-account visibility incident is caused by pagination without an actual inventory/cursor result.
- Directory reads are snapshots, not realtime profile listeners. New registrations/edits may require a refetch, focus/remount or reload. No stale-cache reproduction with the manual accounts was performed.
- An unfiltered list containing only self/ineligible rows currently chooses `noMatches` based on total loaded rows rather than eligible-row count. This is an empty-state wording limitation, not proof that an eligible partner is absent.
- `directoryError` distinguishes permission denial from a generic network/loading failure; other error codes are grouped into network copy. Both UZ and EN include permission, network, retry, loading, empty and no-match text. Profile-readiness issues are routed to onboarding by existing Auth behavior.
- Search is explicitly labeled offered skill; it does not search person names. Adding name search would change semantics and is not proposed without evidence of a separate product requirement.

## 5. Local checks actually executed

| Check                                                                      | Result                 | Scope                                                                                                                                                              |
| -------------------------------------------------------------------------- | ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `node --experimental-strip-types --test test/discovery.unit.test.mjs`      | **6 passed, 0 failed** | Skill+level pairing, language/clear, optional/malformed levels, self/block/inactive/demo exclusions, error helper, product navigation                              |
| Additional in-memory Alo/Muhammadqodir case                                | PASS                   | Pure parser/filter sees each user from the other's UID with complementary skills and missing optional languages/levels/bio; no accounts or persistent data created |
| Frontend `tsc --noEmit --incremental false`                                | PASS                   | Existing Node 24/compiler                                                                                                                                          |
| Scoped ESLint: `PartnerDiscovery.tsx`, `directory-data.ts`, `discovery.ts` | PASS                   | No edits/fixes applied                                                                                                                                             |
| `npm run build`                                                            | PASS                   | Output at `%TEMP%/peerswap-p0-discovery-build.log`; generated build assets only, no deployment                                                                     |

**Not executed in this investigation:** Firebase emulator/security suite, synthetic-account creation, authenticated two-account browser E2E, manual-account browser/network reads, live profile reads or writes, remote index inspection. Current remote Rules inspection **was** executed after explicit approval, as recorded above. The existing user-owned Vite process occupies the standard demo port and was not taken over. The Rules-publication gate must be resolved before representing this as a completed fix. A new disposable port/project setup can be prepared if needed; none was silently substituted for the user's running environment.

Prior evidence remains useful but historical: D4.3F verified the archived baseline denies owner blocks and the minimal candidate permits only bounded owner reads, with **42 Rules cases plus 4 SDK integration cases per policy**. The November 20 Demo Day emulator golden path passed under current local Rules, but did not use the founder's accounts or the deployed policy. Those results are not counted as new passes here.

Required follow-up coverage: actual Alo/Muhammadqodir-like Auth sessions and persisted profiles in a fresh isolated namespace; two-way discovery/reload; empty and specified language/level; clearing filters; page 24/25 and terminal cursor boundaries; updated cached profiles; denied query vs empty result; owner/foreign/admin-other block privacy. A separate private visibility policy must be identified before its test can be specified honestly. Do not weaken existing tests or enable chat to make discovery pass.

## 6. Smallest safe remediation and approval boundary

1. Read-only active release inspection is **complete**, with explicit approval and matching immutable source evidence. A future publication must still perform a just-in-time reread and refuse drift.
2. The smallest correction is the already prepared owner-only, bounded `chat_blocks` read insertion in `rules-candidates/d43d-chat-blocks.rules`, SHA-256 `3770c23c8d265d48c9dc099791999278bb6893f7515ab02061488512a6103fa9`. Preserve direct-write denial, outsider denial and block privacy. Do not remove `ownBlockedPeers`, catch `permission-denied` as an empty set, switch databases, or deploy the broader uncommitted main Rules file.
3. Verify the candidate against the freshly read immutable source/hash and rerun relevant emulator security checks. Any source/release drift requires review; do not silently rebase it.
4. **Publication is a separate approval and conflicts with this sprint's no-deployment restriction.** Stop before it. The existing D4.3G deployment/rollback checklists describe the reviewed process; no command was executed. No Rules, backend, indexes or data changes are made by this report.
5. After any separately approved publication, use a separately approved existing-user diagnostic to distinguish `directoryPage` and `ownBlockedPeers`, then sanitized identity/eligibility/cursor/cache evidence. Merely reopening the app is not guaranteed read-only: AuthProvider can provision/repair profiles. Do not reuse account credentials without authorization.

Existing candidate insertion, for review only:

```rules
match /chat_blocks/{peerUid} {
  allow get: if isOwner(userId);
  allow list: if isOwner(userId) && request.query.limit <= 50;
  allow write: if false;
}
```

This belongs inside `match /profiles/{userId}` in the reviewed active policy. It grants no other user's blocks, no direct writes and no public chat access. The broader active legacy calendar/session risks recorded by D4.3G remain outside this scoped repair; this is not public-beta approval. The D4.3G rollback checklist retains the prior immutable Ruleset, requires fresh identity checks and separately approved rollback authority, and must not overwrite another operator's later release.

## 7. Files changed and readiness

New files only: `docs/P0_PARTNER_DISCOVERY_FIX_REPORT.md` and `docs/evidence/p0-partner-discovery/deployed-policy-verification.json`. Existing source, translation, backend, Rules, Firebase configuration, candidate files and prior reports were not edited. Earlier name-placeholder work and all unrelated uncommitted changes are preserved. The build regenerated ignored artifacts.

Before/after product behavior: **unchanged**. No repaired manual-account result is claimed. The reported P0 remains a blocker for a remote/LAN manual-account demonstration. The separately verified local emulator demo remains available, but it is not proof this incident is fixed.

Next action requiring approval: **a separately scoped Rules-only publication of the existing reviewed candidate to this exact named database**, after fresh release/hash checks, relevant emulator regressions and rollback review. The current brief prohibits deployment, so implementation stops here. Real-account post-fix QA requires its own explicit data/session authorization. No deployment, commit, push, new dependency, authentication bypass, block bypass, payment/PeerPoints/calendar change or unrelated redesign occurred.
