# Proposed rollback checklist — NOT EXECUTED

Rollback is a remote policy mutation requiring separate explicit approval. It changes no user records and cannot reverse prior data mutations or financial effects.

## Current reviewed baseline

- Project: `beaming-multiplexer-qsmzh`, number `617480624840`.
- Database: `ai-studio-p2pswap-dd0d3ce1-74df-4783-ac3d-28766ee593b1`.
- Release: `projects/beaming-multiplexer-qsmzh/releases/cloud.firestore/ai-studio-p2pswap-dd0d3ce1-74df-4783-ac3d-28766ee593b1`.
- Ruleset: `projects/beaming-multiplexer-qsmzh/rulesets/06efd019-b33e-4915-be78-e4f655588772`.
- Ruleset created: `2026-10-16T10:29:08.485295Z`.
- Release updated: `2026-10-16T10:29:09.035687Z`.
- Source: `active-source.rules`, SHA-256 `9dc33a89c183f579411e7059d37d3d2dfe803f6818d27e4e438d84a9d206f5a5`.

These values are the D4.3G capture, not a substitute for the required immediate pre-publication backup. No future release has been published, so there is no new Ruleset ID to restore from yet.

## Procedure requiring future approval

1. Before any publication, archive the exact active release, linked immutable Ruleset, all source files/hashes and timestamps. Verify the old Ruleset remains retrievable. Retain evidence off the disposable emulator workspace without retaining credentials.
2. Trigger review for unexpected authorization expansion, wrong named-database association, source mismatch, sustained owner-list regression after propagation, or newly discovered incompatibility attributable to the narrow patch. A known broader legacy risk is not automatically remedied by reverting this patch.
3. Obtain rollback approval and exclusive publication control. Read the current named release and require it still points to the failing Ruleset from this approved rollout. If another operator changed it, stop and review; do not clobber their release.
4. Read the saved old Ruleset and verify its original hash/association. If missing or altered/unavailable, stop. Creating a replacement Ruleset from backup would require separate authorization; never silently fall back to another historical version or `(default)`.
5. PATCH the **same exact named release** using the deployment checklist's `release`/`updateMask` body, setting `rulesetName` to the verified pre-publication Ruleset. No indexes, Functions, IAM or data changes belong in this operation.
6. Read back the named release and old source; verify the expected Ruleset name/source hash and record the new release update time. Allow propagation before any separately authorized application check.
7. With existing authorized synthetic sessions only, confirm owner `chat_blocks` read denial returns and foreign/anonymous denial remains; profile public reads should retain the prior behavior. Record that Partner/Discovery owner-block readiness will regress under the old policy. Do not work around the denial in application code.
8. Leave public beta/chat/financial release certification NO-GO. This baseline itself retains the legacy risks described in the review. Rules rollback does not make those risks safe or settle historical records.

Mechanism reference: [Firebase release PATCH](https://firebase.google.com/docs/reference/rules/rest/v1/projects.releases/patch). No request was sent.
