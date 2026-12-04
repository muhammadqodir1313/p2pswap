# Proposed scoped publication checklist — NOT EXECUTED

Target: project `beaming-multiplexer-qsmzh` (number `617480624840`), database `ai-studio-p2pswap-dd0d3ce1-74df-4783-ac3d-28766ee593b1`.

Release resource: `projects/beaming-multiplexer-qsmzh/releases/cloud.firestore/ai-studio-p2pswap-dd0d3ce1-74df-4783-ac3d-28766ee593b1`.

1. Obtain separate explicit authorization for Ruleset creation, publication, the exact target/source hash, operator/window and rollback authority. D4.3G grants none of these mutations. Obtain an explicit decision on the legacy financial/chat risks; approval of a Discovery-only repair must not become public-beta approval.
2. Use an already-approved operator identity with the necessary scoped Rules permissions. Do not request a project Owner role or create/export keys as a shortcut. Establish an exclusive publication window and stop concurrent Console/CLI/CI releases. If a single-writer window cannot be established, stop; the documented PATCH payload is not a source-hash compare-and-swap.
3. Immediately before any mutation, GET the exact named release and its linked immutable Ruleset, including attachment point and all source files. Require the project, number, database, release name and association to match. Archive source bytes and metadata. Compare release Ruleset name/updateTime with this reviewed snapshot and its source hash `9dc33a89c183f579411e7059d37d3d2dfe803f6818d27e4e438d84a9d206f5a5`. Any unexpected change, even a new same-source Ruleset identity, stops publication pending review.
4. Verify the candidate hash `3770c23c8d265d48c9dc099791999278bb6893f7515ab02061488512a6103fa9`, inverse insertion proof, exact five-line diff and D4.3F evidence integrity. Reassess test relevance if any owning source/harness changes. Do not automatically rebase. Never substitute main `firestore.rules`.
5. Preserve and verify the prior immutable Ruleset remains retrievable for rollback. Confirm the separate rollback approval/window and propagation/monitoring plan before publishing.
6. Under the future mutation approval only: use the supported Rules management API to create one immutable Ruleset from the exact candidate source in this project. The resource is `POST https://firebaserules.googleapis.com/v1/projects/beaming-multiplexer-qsmzh/rulesets`. Supply exactly one source file, `firestore.rules`, whose content is the candidate bytes. Verify the returned resource by read-back: source hash, file list and any attachment metadata must match the intended named database. No malformed/default-database fallback is allowed.
7. Re-GET the active named release immediately before publication and compare it to the pre-publication capture. Stop on any identity/source/update-time drift. With the exclusive window still in force, PATCH only the exact named release URL below. Use the returned newly created Ruleset name, not a placeholder or guessed UUID. Do not create a release on 404; that contradicts the reviewed existing-release state.

   ```text
   PATCH https://firebaserules.googleapis.com/v1/projects/beaming-multiplexer-qsmzh/releases/cloud.firestore/ai-studio-p2pswap-dd0d3ce1-74df-4783-ac3d-28766ee593b1
   ```

   Proposed body shape, **not executable and not sent**:

   ```json
   {
     "release": {
       "name": "projects/beaming-multiplexer-qsmzh/releases/cloud.firestore/ai-studio-p2pswap-dd0d3ce1-74df-4783-ac3d-28766ee593b1",
       "rulesetName": "<verified-new-ruleset-resource>"
     },
     "updateMask": "rulesetName"
   }
   ```

8. GET the same release and linked source after publication; require exactly the new Ruleset/source hash and correct project/database. Record immutable ID, update/create timestamps and sanitized response metadata. A successful HTTP write alone is not sufficient. Allow for Rules propagation before application assertions; do not repeatedly publish while waiting.
9. Obtain separate authorization for read-only application QA with owner-controlled existing synthetic sessions and approved synthetic documents. Do not create accounts, reset passwords, invoke admin bootstrap or allow automatic profile provisioning. Verify owner empty/populated block reads, Partner/Discovery readiness, settled filters, reload persistence and accessibility. Verify outsider/admin-other-owner bounded reads and group scans remain denied. Live writes, block changes and financial actions are not part of this post-publication read-only check; use emulator regressions for those denials.
10. Preserve unavailable chat messaging. This patch is not a chat release: private conversations, inbox, requests and notifications remain denied by current policy, and local callables remain emulator-gated. Do not ship copy or controls implying chat availability.
11. Stop on hash/identity drift, unresolved exclusive-writer control, invalid source, wrong database, unexpected permissions, failed owner reads after propagation or unavailable authorized QA session. If publication already happened, follow the separately approved rollback checklist; never automatically overwrite a later unrelated operator's release.

Default CLI deployment is inappropriate: `firebase.json` references the broader main rules file. This plan deliberately avoids aliases, `(default)`, indexes, Functions and frontend deployment. No deploy script or temporary configuration was created.

References: [Ruleset creation](https://firebase.google.com/docs/reference/rules/rest/v1/projects.rulesets/create), [release PATCH body](https://firebase.google.com/docs/reference/rules/rest/v1/projects.releases/patch), [named releases and propagation](https://firebase.google.com/docs/rules/manage-deploy).
