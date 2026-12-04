# D4.3G — Read-Only Named-Database Release Verification & Security Review

Date: 2026-11-17 (Asia/Tashkent)

## 1. Executive summary

**D4.3G PARTIAL — RELEASE RISKS OR REVIEW GAPS REMAIN**

Fresh remote verification succeeded. The exact named-database release points to immutable Ruleset **`06efd019-b33e-4915-be78-e4f655588772`**. Its freshly retrieved source is **byte-for-byte identical to the archived baseline tested in D4.3F**, with SHA-256 `9dc33a89c183f579411e7059d37d3d2dfe803f6818d27e4e438d84a9d206f5a5`. The existing candidate still differs only by the five-line owner-only `chat_blocks` read rule. No rebase or Rules change was needed or made.

This resolves the active-release evidence gap. It does **not** resolve the preserved calendar/session trust-boundary problems, privileged ledger-write policy, legacy-chat bypass paths, missing private-chat read policy, unverified deployed Functions parity, or local backend build-manifest failure. Consequently deployment readiness and Public Beta remain **NO-GO**. A narrowly scoped development read repair could be considered only under a separate, explicit decision that does not certify the broader platform.

No remote resources were modified. No live user documents were read. No live authenticated application tests, account actions, financial mutations, emulator starts, builds, deployment, commit, push or Sandbox operations occurred.

## 2. Authorization and scope

The user's D4.3G request authorized repository inspection, existing-session read-only release/source retrieval, risk review, local evidence and proposed publication/rollback procedures. It did not authorize Ruleset/release creation or update, IAM/account changes, live document reads, live Functions invocation, or release execution.

The pre-existing dirty working tree was preserved. The initial SHA-256 inventory covered 622 existing repository files. This phase adds documentation/evidence only; application code, tests, main/candidate Rules, Firebase configuration, existing D4 guards and prior evidence remain unchanged.

## 3. Exact Firebase project/database identity

| Identity | Verified value and basis |
| --- | --- |
| Project | `beaming-multiplexer-qsmzh` — Console page and API release/Ruleset resource names |
| Project number | `617480624840` — fresh Ruleset attachment point, also matches local configuration |
| Database | `ai-studio-p2pswap-dd0d3ce1-74df-4783-ac3d-28766ee593b1` — release suffix, attachment point, Console URL/database selector and local configuration |
| Local Rules target | `firebase.json` explicitly names this database but points to broader main `firestore.rules` |
| Historical alias | `.firebaserc` calls the project `production`; that label provides no operational authorization |

No `(default)` release was used for remote verification. The local emulator database used in D4.3F is separate and supplies no evidence about this remote release identity.

## 4. Read-only access and verification method

An already signed-in Chrome Firebase Console session could open the exact named-database Security/Rules page. No sign-in/account switching, new credential, scope grant, Cloud Shell, IAM inspection/change, Rules Playground execution or publication control was used.

A normal reload was observed with the supported tab CDP network capability. Only successful response bodies for the exact named release and its **linked** immutable Ruleset were read. The release's `rulesetName` was matched to the Ruleset's `name`; its `attachmentPoint` independently matched the exact project number/database. This did not rely on an unlinked historical timeline entry or on the local rules file.

Source SHA-256 was computed independently from the retrieved API `source.files[0].content` using Web Crypto over UTF-8 bytes. It is 11,706 bytes. The source artifact was materialized from the archived bytes only after their hash/length were proven identical to that fresh API content: the browser clipboard bridge did not expose the copy to the host clipboard. This transport limitation did not prevent retrieving or independently hashing the remote source. It is disclosed in `active-release.json`; the archive was not used to infer the current release, Ruleset or remote hash.

Sanitized metadata is locally transcribed from the returned API fields. No OAuth/refresh tokens, cookies, authorization headers, service-account material, live document data or query-string API keys were retained in evidence. Existing session IAM breadth was not audited; this is evidence of read-only use, not proof that the principal itself has only viewer permissions.

## 5. Current active release and Ruleset identity

Capture recorded at **`2026-11-17T04:48:08.787Z`** (09:48:08 Asia/Tashkent).

```text
Release:
projects/beaming-multiplexer-qsmzh/releases/cloud.firestore/ai-studio-p2pswap-dd0d3ce1-74df-4783-ac3d-28766ee593b1

Linked immutable Ruleset:
projects/beaming-multiplexer-qsmzh/rulesets/06efd019-b33e-4915-be78-e4f655588772

Attachment point:
firestore.googleapis.com/projects/617480624840/databases/ai-studio-p2pswap-dd0d3ce1-74df-4783-ac3d-28766ee593b1
```

| Field | Fresh API value |
| --- | --- |
| Release created | `2026-10-14T03:51:02.021976Z` |
| Release updated | `2026-10-16T10:29:09.035687Z` |
| Ruleset created | `2026-10-16T10:29:08.485295Z` |
| Source files | Exactly one, `firestore.rules` |

The release is a mutable named pointer; the linked Ruleset identity is the immutable source identity. This is a point-in-time observation. Immediate pre-publication revalidation remains mandatory.

## 6. Source hash and drift comparison

| Source | SHA-256 |
| --- | --- |
| Fresh remote source | `9dc33a89c183f579411e7059d37d3d2dfe803f6818d27e4e438d84a9d206f5a5` |
| Archived D4.3C baseline | `9dc33a89c183f579411e7059d37d3d2dfe803f6818d27e4e438d84a9d206f5a5` |
| Tested minimal candidate | `3770c23c8d265d48c9dc099791999278bb6893f7515ab02061488512a6103fa9` |
| Broader main repository Rules | `bc6ba75b541ff906b4da73b601b2d1e6437678bd8dd0799fd353aaf7c32192e6` |

All historical hash expectations matched. `active-baseline.diff` is empty and its diff command exited 0. Thus profiles, chat, block lists, calendar, sessions, PeerPoints, ledger, admin permissions, collection-group access and recursive wildcard policy have **no new remote-versus-archive drift**. The older active policy still differs materially from the newer main repository file.

`active-candidate.diff` records exactly the intended five added lines. A separate byte-level inverse check removed that one insertion and recovered both the active source and archive exactly. No candidate regeneration/rebase or broader policy reconciliation was performed. The main repository Rules file is not the reviewed publication candidate.

## 7. Minimal patch assessment

The candidate adds this block directly inside `/profiles/{userId}`:

```rules
match /chat_blocks/{peerUid} {
  allow get: if isOwner(userId);
  allow list: if isOwner(userId) && request.query.limit <= 50;
  allow write: if false;
}
```

The existing `isOwner` requires a non-null authenticated identity with `request.auth.uid == userId`. No administrator exception, peer read, recursive wildcard grant or client write is introduced. D4.3F verified empty/populated owner reads at limits 1/50, pagination and own get; missing-limit/51, anonymous/other/admin-other reads, direct block writes, a collection-group scan and unexpected nested reads were denied. This phase inspected those exact result artifacts; it did not rerun emulator tests.

The intended application query orders document IDs, uses `limit(50)` and `startAfter` and caps application traversal at twenty pages. The Rules grant limits each request, not total owner pagination. That is consistent with the intended owner-readable private projection.

The patch repairs a missing read grant. It does not grant any block mutation, populate a block projection, enable a callable, modify settlements or certify every possible query form. D4.3F's passing representative unrelated-policy cases are not proof that the preserved legacy policy is suitable for public beta.

## 8. Legacy security-risk matrix

The detailed machine-readable matrix is [security-risk-matrix.json](evidence/d43g/security-risk-matrix.json). Every entry records owning paths, invariant, evidence, impact, severity, whether the patch changes the risk, remediation scope, beta implication and required verification.

| ID | Finding and evidence classification | Severity | Beta implication; patch effect |
| --- | --- | --- | --- |
| G1 | Active calendar rules allow owner edits to both completion flags, status and booked role/cost fields. D4.3F verified a legacy completion-flag write. Local calendar settlement trusts existing flags and an existence-only deterministic ledger marker. Confirmed policy gap; live backend composition unverified. | High | Blocks financial/session beta; unchanged by patch |
| G2 | Active session rules allow ordinary direct creation without callable quota accounting, and either participant can update both confirmations/status. Local settlement consumes these flags and short-circuits on completed/settled. Confirmed policy gap; financial exploit chain is source-based and conditional on deployed Functions. | High | Blocks session/PeerPoint beta; unchanged |
| G3 | Admin clients can create/update/delete ledger entries; local main rules preserve this grant. D4.3F verified admin creation and normal-client denial. This is a privileged trust/immutability design risk, not demonstrated ordinary-user claim forgery. | High | Requires explicit financial security decision/remediation; unchanged |
| G4 | Active legacy message writes lack the new status/block/consent checks and rates. New callable emulator gating does not mediate direct legacy Firestore writes. Participant send/read was verified in D4.3F. | High | Blocks a beta promising effective block/gated-chat behavior; unchanged |
| G5 | Active private-conversation/request/inbox/notification read grants are absent; default denial remains. Local new-chat callables deliberately reject non-emulator use. This is missing coordinated deployment/availability, not message exposure. | Medium | Live-chat beta blocked; only owner-block reads improve |
| G6 | Financial/session callables and schedulers remain defined independently of frontend hiding. Local auth/participant/admin protections are present; deployed versions/schedules and intended availability have not been verified. | Medium | Operational policy/evidence required; unchanged |
| G7 | Own-profile creation pins free plan/ten points/zero optional quota and transactions preserve existing profiles. Starter-reward multi-account abuse is an unverified policy question, not established arbitrary balance escalation. | Medium | Conditional economics/anti-abuse review; unchanged |
| G8 | Read-only local preflight reports stale/unprepared backend build artifacts. Required symbols exist but the input manifest no longer matches. This is a local artifact defect, not proof of deployed stale code. | Medium | Coordinated backend release blocked; independent of the read grant |

For G1/G2, a client-controlled completed state can bypass the server settlement path. Forged peer confirmation may also cause an unconsented transfer **if** the reviewed backend is deployed. No financial mutation or end-to-end exploit was attempted. Deployed Rules are now verified; deployed Functions and historical records are not. Those distinctions must survive any later risk summary.

For G3, Firebase custom claims come from the verified authentication token, not arbitrary profile fields. The repository's admin check also trusts server-controlled UID configuration/admin documents and a verified bootstrap-email fallback. Actual claim issuance, current admins and IAM were not inspected. Calling that helper can provision an admin document, so it was not invoked as a read-only diagnostic. A privileged direct ledger grant contradicts an unqualified append-only-ledger claim even if administrator access is intentionally trusted.

The minimal read patch neither introduces nor repairs these legacy risks. The already-correct local admin dispute settlement transaction and Firebase UID handling must not be reported as missing fixes.

## 9. Backend and frontend compatibility

| Contract | Current evidence and limit |
| --- | --- |
| `ownBlockedPeers()` | Exact bounded query fits the candidate; real helper passed D4.3F with 41/121 projection, empty result and cross-user denial |
| Partner Profile | `src/routes/partner.tsx` independently reads the public profile and own blocks, and rejects blocked/inactive/demo partners; the candidate removes the known own-block readiness denial |
| Discovery | `PartnerDiscovery.tsx` combines directory and own blocks; `filterDirectory()` excludes blocked IDs. SDK data composition passed; settled browser filters and presentation remain unverified |
| Block/unblock/report | Client wrappers call Functions. Local new-chat operations are emulator-only, and their private request/inbox/notification reads are absent remotely. A read-only block grant cannot make those actions available |
| Chat requests/private messaging | Local callables validate auth, action IDs, membership/consent, pair state and limits; the active policy lacks their coordinated reads. Do not enable or advertise live chat under this patch |
| Legacy sessions/calendar | Reviewed server settlement code is transactional and role-checked, but active client Rules can forge state on which it relies. Rules-only owner-block publication does not coordinate that trust boundary |
| Cloud Functions database | `getDb()` explicitly chooses the named database outside validated demo emulator mode. Admin SDK operations use IAM and bypass client Rules; a client read grant is not their authorization layer |
| PeerPoint provisioning | `provisionProfile()` initializes a missing own profile transactionally with ten points/free plan and preserves existing profiles; active Rules block ordinary balance/plan/quota edits. Account-abuse policy remains separate |
| Calendar 2.0 | Local main Rules include server-only v2 paths; foundation transaction/notification modules are emulator-only and not production callable exports. The minimal patch does not release them |
| Indexes | Existing index configuration was inspected locally. The owner-block document-ID query needs no new composite index in this plan; live index parity was not inspected |

Server libraries' IAM/Rules distinction is documented by [Firebase](https://firebase.google.com/docs/firestore/security/rules-conditions). No Admin SDK was initialized during this audit.

Financial exports reviewed include `createSwapRequest`, `confirmSessionAttendance`, `completeSession`, `confirmCalendarSessionAttendance`, `requestSubscriptionUpgrade`, `cancelSubscription`, `adminSetUserPlan`, `adminResolveSession`, `weeklyReset` and `autoResolveStaleSessions`. Hiding `financialUI`/sessions does not remove those exports. In local code, upgrade requests remain pending rather than granting a plan; cancellation changes the caller's plan; admin plan/dispute operations require authorization; the stale-session job flags review rather than automatically paying. None was called or assumed deployed merely because its source exists.

The read-only `scripts/release-preflight.mjs` exited **1**:

- Explicit named-database configuration: true.
- Mandatory Functions predeploy preparation hook: present; actual preparation requires Node 22.
- Required settlement symbols in compiled output: present.
- Backend build-manifest verification: **false — source/config changed after preparation**.
- Historical calendar provenance and release/rollback approval: still unresolved.

The preflight's generic frontend-hosting approval message is not proof the selected target is unknown: Cloudflare Workers was previously selected. Its alias-oriented property name also provides no deployment authorization. Do not run `prepare:deploy`, `npm test --prefix functions`, or build-backed test scripts during this read-only phase; those can rewrite generated artifacts.

## 10. Proposed deployment procedure

The complete non-executed [deployment checklist](evidence/d43g/deployment-checklist.md) specifies operator approval, an exclusive publication window, immediate GET of the exact named release/linked source, immutable identity/update-time/source comparison, candidate integrity, and stop-on-drift behavior.

The proposed mechanism is a supported Rules API Ruleset creation followed by PATCH of **only the exact existing named release** with `release.rulesetName` and `updateMask: rulesetName`. The reviewed baseline ID/hash must still match immediately before publication. Any drift requires review and relevant fresh testing; do not silently rebase or create a fallback release. See the official [Ruleset creation](https://firebase.google.com/docs/reference/rules/rest/v1/projects.rulesets/create) and [release PATCH schema](https://firebase.google.com/docs/reference/rules/rest/v1/projects.releases/patch).

No request bodies were sent, no Ruleset was created and no deploy script/configuration was generated. Root `firebase.json` points to the broader main Rules and must not be used to publish this narrow candidate incidentally. The plan excludes indexes, backend and frontend deployments.

Post-publication planning requires read-back of the exact release and candidate source, propagation allowance, and **separately authorized** read-only normal-client QA using existing owner-controlled synthetic sessions. No automatic profile provisioning, signup, reset, financial mutation or block mutation belongs in that read-only QA. Rules changes can take time to propagate; immediate application dependence must be controlled. [Firebase rollout guidance](https://firebase.google.com/docs/rules/manage-deploy).

## 11. Proposed rollback procedure

The [rollback checklist](evidence/d43g/rollback-checklist.md) records the exact current pre-publication release, old immutable Ruleset, source and hash. These must be refreshed and backed up immediately before any future publication.

Under separate rollback approval, verify the active release still points to the failing Ruleset from that rollout, verify the saved old Ruleset remains retrievable with the original source hash, and PATCH the **same named release** back to it. Stop if another operator has changed the release. Read back identity/source and allow propagation before separately authorized synthetic checks. Missing old resources cannot trigger silent recreation or use of another historical/default policy.

Rollback would deliberately restore the owner's current `chat_blocks` denial and associated Partner/Discovery readiness problem. It does not make the old financial/calendar/chat policy safe, reverse data mutations or settle historical records. No rollback was executed.

## 12. Release blockers

Resolved with fresh evidence:

- Exact project/number/named database and active linked immutable Ruleset.
- Active source equality with the D4.3F-tested baseline.
- Five-line candidate scope and unchanged historical hashes.

Still blocking a broader release:

- Confirmed legacy client-authority gaps and their unverified deployed-backend composition.
- Privileged ledger immutability/trust decision.
- Private messaging remains unavailable and legacy messaging requires containment review.
- Stale local backend build artifacts; deployed Functions/scheduler/IAM parity outside this authorization.
- Historical attendance/settlement provenance unknown; no live records were read.
- Authorized reusable normal-user browser QA session and a safe no-signup/no-profile-repair replay path are not established.
- Explicit publication/rollback approval, exclusive operator window and risk decision remain pending.

These are a mixture of confirmed policy gaps, missing deployment/QA evidence and pending decisions. They are not all new code defects. None prevents isolated local UI work under the existing feature gates.

## 13. Evidence inventory and verification

New sanitized evidence under `docs/evidence/d43g/`:

- `active-release.json`: fresh exact resource linkage, timestamps, attachment point, API-derived source hash and method/transport limitations.
- `active-source.rules`: exact bytes matching the freshly API-hashed source.
- `source-comparison.json`: expected hashes, byte equality, inverse insertion and semantic-area equality results.
- `active-baseline.diff`: empty, no current-versus-archive difference.
- `active-candidate.diff`: exact five-line addition.
- `local-preflight.json`: actual read-only preflight result; exit 1 is expected evidence of blockers.
- `security-risk-matrix.json`: detailed classified findings, impacts, next-phase tests and beta decisions.
- `deployment-checklist.md`, `rollback-checklist.md`: proposals only.
- `sha256-manifest.json`: artifact/source-reference integrity hashes.

Newly executed checks: fresh read-only remote release/Ruleset/source retrieval; independent API-content SHA-256; local hash/byte/insertion checks; static source review; read-only release preflight. No new unit, emulator, SDK, browser, backend compilation or production-build result is claimed. D4.3F's **220 unit tests, 84 Rules assertions and eight helper/data integrations** remain prior-phase results for the unchanged candidate, not new D4.3G passes.

## 14. Files changed

Only this report and ten D4.3G evidence files above were added. The final SHA-256 inventory found all 622 pre-existing files unchanged and none removed. Existing source, Rules, candidate, configuration, tests, D4 guards and prior-stage artifacts were not edited. Evidence JSON and release-link/hash checks passed; a heuristic scan found no JWT, private-key, unredacted bearer or query-key patterns in the retained artifacts. `git diff --check` passed with existing LF/CRLF notices only. No commit or push occurred.

## 15. Next action requiring user approval

Recommend a narrowly scoped **offline legacy session/calendar trust-boundary reproduction and remediation-design phase**, plus a separate decision on privileged ledger policy. It should use synthetic emulator data to prove the combined Rules/backend cases before proposing coordinated changes. Deployed Functions/scheduler metadata inspection and local backend artifact preparation each require a clearly scoped next authorization; no live financial or user-document probes are needed as a shortcut.

Do not proceed to publication solely because the active source matches. A Discovery-only development patch would still require explicit scoped publication/risk/rollback approval and a safe existing-user QA plan. D4.3G stops here with **PARTIAL**, not deployment readiness or public-beta approval.
