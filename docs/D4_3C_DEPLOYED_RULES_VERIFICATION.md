# D4.3C — Deployed Firestore Rules Verification

## 1. Verdict and confirmed cause

**D4.3C VERIFIED — ROOT CAUSE CONFIRMED**

The current deployed policy for the approved named database **does not contain a `chat_blocks` match**. It allows signed-in reads of `/profiles/{userId}` documents, but that permission does not extend to subcollections. The only matching rule for `/profiles/{ownerUid}/chat_blocks/{peerUid}` is the recursive default denial. Therefore the authenticated owner's collection-list query is denied regardless of its valid `limit(50)`.

This confirms deployment-policy drift as the cause of the owner-block denial observed in D4.3B. It explains why `publicPartner` and `directoryPage` succeed while `ownBlockedPeers` fails. No Rules modification, deployment, IAM change, account action or Firestore data write was performed.

## 2. Verified project and database

| Item | Evidence |
| --- | --- |
| Project ID | `beaming-multiplexer-qsmzh`; local configuration and Console project heading/URL match |
| Project number | `617480624840` in local configuration; previously independently verified in D4.3B, not re-queried here |
| Named database | `ai-studio-p2pswap-dd0d3ce1-74df-4783-ac3d-28766ee593b1`; local Firebase configuration, SDK initialization, deployment target and Console database selector/URL match |
| Console policy page | [Exact named-database Security Rules view](https://console.firebase.google.com/project/beaming-multiplexer-qsmzh/firestore/databases/ai-studio-p2pswap-dd0d3ce1-74df-4783-ac3d-28766ee593b1/security/rules) |
| Current version displayed | Starred, selected `Oct 16, 2026 • 3:29 PM`, observed on initial load and reload; display timezone was not separately verified |

`.firebaserc` retains the historical alias `production` for this same explicitly approved non-public development project. `firebase.json` explicitly targets the named database above. This audit did not select `(default)`, an alternate project or another database.

Read the D4.2, D4.3A and D4.3B reports and current source. Branch: `fix/stage-3-2-stabilization`; HEAD: `f3c49b2`. The working tree was already dirty; a SHA-256 baseline covered **584 existing files** before this audit.

## 3. Local rules and exact query contract

Relevant source: `firestore.rules:14`, `:204`, `:222` and `src/lib/directory-data.ts:28`.

```rules
function isOwner(userId) {
  return isSignedIn() && request.auth.uid == userId;
}

// Inside match /profiles/{userId}
match /chat_blocks/{peerUid} {
  allow get: if isOwner(userId);
  allow list: if isOwner(userId) && request.query.limit <= 50;
  allow write: if false;
}
```

`isSignedIn()` requires `request.auth != null`. There is no separate administrator exemption for another user's block projection. The parent profile read allowance is intentionally not the block privacy policy.

`ownBlockedPeers(viewerUid)` uses the application's shared, explicitly named Firestore `db`:

```ts
query(
  collection(db, "profiles", viewerUid, "chat_blocks"),
  orderBy(documentId()),
  limit(50),
  // startAfter(previousLastDocument) on subsequent pages
)
```

It calls `getDocsFromServer`, collects IDs with `blocked === true`, stops when fewer than 50 documents are returned, and has a 20-page safety cap. The failed D4.3B viewer was `zCZFOCvd6ObRRmgane82lVDolAb2`; its query path was its own `profiles/zCZFOCvd6ObRRmgane82lVDolAb2/chat_blocks`, not the partner's private block collection.

This shape satisfies the checked-in owner/list-limit predicate. There is no multi-field filtering or composite-index requirement in this query that explains the captured `permission-denied`.

## 4. Authorized deployed-policy evidence

Firebase CLI session discovery reported **zero logged-in accounts**, with no project-default account. No gcloud command or credential environment override was found. No credentials were requested, exported or obtained from private stores.

An existing signed-in Chrome Firebase Console session had access to the approved project. It was used solely to navigate to Firestore and the exact named database's Security tab. No sign-in flow, account switch, permission grant, Cloud Shell activation, Develop & Test action, Rules Playground execution or publish operation occurred. Existing session IAM roles were not audited; this is a record of read-only use, not a claim that the principal has only viewer permissions.

The initial direct route lacking `/security/` redirected to project overview. Navigation through the visible Firestore and Security controls reached the verified URL above. The page selected the starred current rules version by default. No older timeline version was selected. Reload preserved the same selected version and source view.

The complete editor source was copied with select-all/copy; no text was entered into the editor. The copy begins with `rules_version = '2';`, ends with the closing service braces, and contains the entire profile block and all other match declarations. A full-source search found no `chat_blocks` occurrence and no alternate positive recursive grant covering that subcollection.

Evidence saved:

- [Deployed policy snapshot](evidence/d43c/deployed-policy.txt), 11,706 UTF-8 bytes.
- [Verification metadata](evidence/d43c/verification.json), including target, method, selected version and checksums.
- Computer Use observations/screenshots in this conversation show the named database, selected starred version and deployed source. No PNG file was separately exported; the text snapshot is the durable local source evidence.

| Source | SHA-256 |
| --- | --- |
| Console-copied deployed source | `9dc33a89c183f579411e7059d37d3d2dfe803f6818d27e4e438d84a9d206f5a5` |
| Current local `firestore.rules` | `bc6ba75b541ff906b4da73b601b2d1e6437678bd8dd0799fd353aaf7c32192e6` |

The difference persists after whitespace removal; it is not merely formatting drift.

**Metadata limitation:** the Console observation did not expose the ruleset UUID. Passive response observation did not obtain an authenticated Rules REST release/ruleset JSON response. The source and active version were retrieved through the administrative UI, not by exporting browser tokens. The installed Firebase CLI maps named Firestore releases to `cloud.firestore/{databaseId}`; its expected Rules API release resource is `projects/beaming-multiplexer-qsmzh/releases/cloud.firestore/ai-studio-p2pswap-dd0d3ce1-74df-4783-ac3d-28766ee593b1`. That resource naming is verified from CLI source, not presented as a server-returned release ID. API-backed release-ID archival remains a future release-preparation step if needed; it does not change the observed source mismatch.

## 5. Rule comparison and denied operation

Deployed snapshot, lines 6–8:

```rules
match /{document=**} {
  allow read, write: if false;
}
```

Deployed profile block, lines 42–70, starts with:

```rules
match /profiles/{userId} {
  allow read: if isSignedIn();
  // create/update/delete rules for the profile document
  // No subcollection match exists here.
}
```

Relevant comparison:

| Contract | Deployed | Local |
| --- | --- | --- |
| Signed-in profile document reads/list | Allowed | Allowed |
| Owner `chat_blocks` document get | No matching positive grant | Owner-only |
| Owner `chat_blocks` list with limit ≤50 | No matching positive grant | Owner-only, bounded |
| Other-user block reads/list | Denied | Denied |
| Direct client block writes | Denied | Denied |

The denied operation is a **collection query/list** over the authenticated viewer's own block documents. Ownership and a limit cannot satisfy a rule that is absent from the deployed source. Decreasing the limit, changing pagination, forcing polling or repeating login cannot create the missing grant.

Firestore document rules do not automatically apply to subcollections; explicit nested matches are required. The default-false match does not override a valid positive allowance, but here there is no such allowance for this path. This follows Firebase's [rules hierarchy and overlapping-match documentation](https://firebase.google.com/docs/firestore/security/rules-structure).

## 6. Confirmed cause versus remaining hypotheses

**Confirmed:** the active named-database source lacks the locally implemented owner-block policy. Its default denial explains the D4.3B authenticated `permission-denied`, while its profile read rule explains the two successful profile/directory reads. This is a missing deployed authorization grant, not an unauthorized-access vulnerability or a demonstrated bug in `ownBlockedPeers` query construction.

**Not needed to explain this denial:** a missing index, malformed partner profile, wrong database, language filtering, responsive CSS, transport failure or a need to bypass Rules with Admin SDK.

**Still unverified:** the exact deployment event/actor that left the older rules active, REST ruleset UUID/update timestamps, current remote Functions deployment parity, and the historical cause of D4.2 WebChannel warnings. None is required to infer a different primary cause after observing the missing subcollection policy.

**Broader drift:** the deployed snapshot also lacks the current `private_conversations` matches and contains older profile/calendar update policy. For example, its calendar update field list includes `status`, `peerpoint_cost`, `owner_done` and `partner_done` (snapshot line 183), while local rules contain later settlement protections. These are static policy differences, not newly executed exploit tests. They require a separate security/rollout review. Do not publish all current uncommitted local rules as an incidental fix for one owner-list problem, and do not assume the current frontend's hidden features are server-side protections.

## 7. Minimal remediation proposal — NOT APPLIED

There is no missing local rule to re-add: the intended block already exists in `firestore.rules`. The proposed scoped release candidate would restore that explicit block inside the deployed `/profiles/{userId}` match while preserving every unrelated rule from the reviewed active base:

```diff
 match /profiles/{userId} {
+  match /chat_blocks/{peerUid} {
+    allow get: if isOwner(userId);
+    allow list: if isOwner(userId) && request.query.limit <= 50;
+    allow write: if false;
+  }
   allow read: if isSignedIn();
   // All unrelated deployed conditions remain unchanged in this narrow candidate.
 }
```

This exact local-contract restoration includes owner document `get` as well as the required bounded `list`; it does not grant peer/admin access to another user's blocks. If approval is restricted strictly to list-only access, omit the `get` grant in that separately reviewed candidate and document the intentional difference from the local contract. No recursive profile-subcollection read, `isAdmin()` exception, block write allowance or chat enablement is proposed.

Do not implement either variant during D4.3C. Preparing a candidate, running write-backed emulator tests, and any eventual named-database publication require separate approval. The broader deployment drift must be considered before choosing between a narrow restoration and a coordinated security release.

### Rollback and release verification proposal

1. Before any future publication, reread the exact named-database active release/source; compare its hash with this snapshot to detect intervening changes. Archive the active ruleset/release ID through authorized tooling when available.
2. Produce and review the minimal candidate diff against that fresh deployed base. Compile/test it in an explicitly authorized disposable emulator namespace; no real data import is needed.
3. Require separate explicit approval for publication to this named database. Do not infer deploy authorization from this audit or use the default database release.
4. After an approved publication, re-read the active named-database source and verify the intended difference. With a reusable normal synthetic-user session, repeat the owner-list and Partner/Discovery checks. Do not use administrator bypass reads as application QA.
5. If rollback is approved and required, restore precisely the previous named-database policy/release, or revert only the scoped addition against an unchanged base. This changes policy only, not records; no data migration is required. Expect the owner-list failure to return. Verify both owner denial and outsider denial after rollback. Do not roll back to a different database or unrelated historical policy.

The snapshot is an audit artifact, not an independently validated deployment package or a promise that all its legacy security behavior is acceptable.

## 8. Required security regression tests — proposed, not executed

Use an authorized disposable emulator with synthetic fixtures and normal authenticated SDK contexts. Run the unchanged deployed snapshot as the negative baseline and the reviewed candidate as the proposed correction.

| Test | Expected candidate outcome |
| --- | --- |
| Owner lists empty own `chat_blocks`, `limit(50)` | Success, empty result |
| Owner lists populated own blocks at limits 1 and 50 | Success; correct private records |
| Owner paginates with document-ID ordering and exclusive cursor | Success without leaking another owner |
| Owner list without a limit or with limit 51 | Denied |
| Owner gets own block document | Success if exact local-contract candidate is approved; denied if intentionally list-only |
| Unauthenticated get/list | Denied |
| Different authenticated user gets/lists owner's blocks, with valid limit | Denied |
| Different UID with an admin claim | Still denied by this owner-only block policy |
| Cross-owner/collection-group block scan | Denied |
| Owner/peer/admin direct block create/update/delete | Denied; callable authority unchanged |
| Deeper unexpected subcollection reads | Denied; no recursive grant introduced |
| Unrelated profile, chat, calendar, financial policy | No additional changes versus the chosen reviewed base |

Also test authenticated `ownBlockedPeers` against the candidate, then combined Partner and Discovery behavior. A successful empty query must not be fabricated when a query is denied. Existing backend/emulator security tests can be reused, but no emulator, fixture write or integration test was run in this read-only audit.

## 9. QA continuation assessment

Reviewed the final corrected D4.3B runner and reader:

- Route-content readiness now precedes shell readiness, recognizing that AppLoading itself contains navigation.
- Axe explicitly waits for the settled gated Chatlar heading.
- The close control uses `Yopish`; signed-out destinations accept `/` or `/login`.
- Login and reload tests are gated on preceding action success.
- Independent reads retain SDK errors and settlement details, with bounded diagnostic waits and explicit named-database identity checks.

However, the runner still has creation-based startup modes, not a general read-only existing-session replay mode. Its persistent inventory has **two reserved attempts and two created accounts**. Both fresh-start and uncreated-B continuation guards refuse another automatic creation. Its credentials were process-memory only and browser contexts closed.

The Firebase Console administrator session used here is **not** a reusable normal Firebase Auth synthetic-user session. Do not substitute console IAM privileges for client Rules testing. No authenticated application rerun was executed.

| Remaining QA | Prerequisites |
| --- | --- |
| Settled Discovery filters | Approved owner-block policy correction, or another explicitly approved compatible test environment; successful directory and own-block queries; terminal DOM readiness |
| Axe on fully loaded pages | Normal synthetic-user session; route-specific content readiness, not navigation alone |
| Logout/login | Owner-controlled credentials/session for an existing synthetic account; no account creation/reset; independent prerequisite assertions |
| Reload persistence | Successful real login first; verify the same UID and own-profile data after reload |

Before another real-backend run, separately approve a no-signup/no-profile-repair reuse mode and a secure user-controlled synthetic-session workflow. Current AuthProvider bootstrap can provision/repair profiles under some conditions, so merely reopening the app is not a guaranteed no-write diagnostic path. The D4.3B account allowance remains exhausted. No password reset, token export, impersonation or account deletion is proposed.

## 10. Files changed, checks and next approval

New audit artifacts only:

1. `docs/D4_3C_DEPLOYED_RULES_VERIFICATION.md`
2. `docs/evidence/d43c/deployed-policy.txt` — copied deployed source, not the active local `firestore.rules`
3. `docs/evidence/d43c/verification.json`

No existing policy/configuration/application/test file was modified. Existing unrelated Git changes were preserved. No build or application tests were rerun because this phase changes only documentation/evidence; D4.3B's 198-unit result and 92/13 stage result remain historical, not new D4.3C test passes.

Next action requiring user approval: **prepare and emulator-test the scoped named-database policy candidate and add a safe existing-user QA replay path**. This would still not authorize deployment. Any publication, IAM change or broader policy reconciliation needs its own concrete review and explicit approval.

D4.3C stops here. No automatic remediation, D4.3D work, live chat enablement, Sandbox work, migration, deployment, commit or push occurred. Public Beta/production readiness is not claimed.
