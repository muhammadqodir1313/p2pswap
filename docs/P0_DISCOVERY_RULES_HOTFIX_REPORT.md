# PeerSwap P0 Discovery Rules hotfix

November 21, 2026, Asia/Tashkent. Branch `fix/stage-3-2-stabilization`, HEAD `f3c49b2`.

**Deployment status — published and verified.** The named Firestore release points to Ruleset `ad3f5d50-c224-441d-a97f-4ea8d2f197b2`. Its active source matches the approved candidate byte for byte.

## Publication and read-back

| Item                       | Verified result                                                                                                      |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Project and number         | `beaming-multiplexer-qsmzh`, `617480624840`                                                                          |
| Named database             | `ai-studio-p2pswap-dd0d3ce1-74df-4783-ac3d-28766ee593b1`                                                             |
| Release                    | `projects/beaming-multiplexer-qsmzh/releases/cloud.firestore/ai-studio-p2pswap-dd0d3ce1-74df-4783-ac3d-28766ee593b1` |
| Attachment                 | `firestore.googleapis.com/projects/617480624840/databases/ai-studio-p2pswap-dd0d3ce1-74df-4783-ac3d-28766ee593b1`    |
| Previous immutable Ruleset | `06efd019-b33e-4915-be78-e4f655588772`, re-read immediately before the release update                                |
| Active immutable Ruleset   | `ad3f5d50-c224-441d-a97f-4ea8d2f197b2`                                                                               |
| Published                  | November 21 at 00:50:43 Tashkent time (`2026-11-20T19:50:43.742357Z`)                                                |
| Active source              | One `firestore.rules` file, 11,890 UTF-8 bytes                                                                       |
| Active source SHA-256      | `3770c23c8d265d48c9dc099791999278bb6893f7515ab02061488512a6103fa9`                                                   |

After the founder signed in, the installed Firebase CLI session authenticated successfully. The project IAM check confirmed `firebaserules.rulesets.create`, `firebaserules.rulesets.get`, `firebaserules.releases.get`, and `firebaserules.releases.update`. The named release and linked prior Ruleset matched the recorded identity, timestamps, attachment, and archived digest both during preflight and immediately before the update. The local candidate matched the exact five-line insertion into that archived source.

The Rules API created the candidate with the named database attachment. A GET verified its identity, attachment, and exact source before PATCH. PATCH of the existing named release returned HTTP 200. Subsequent GETs of the release and linked Ruleset verified the new active digest and attachment. The remote writes were confined to that Ruleset creation and the named release pointer update. Sanitized operation evidence is in `%TEMP%/peerswap-authorized-p0-publish-result.json`.

Rechecked passing evidence from 50 chat-consent, 93 backend, and 21 Firestore emulator cases, plus 46 checks on each of the archived and candidate policies. A fresh containment run passed all 34 checks. Owner reads and foreign, oversized, and client-write denials were exercised in the emulator. Live application behavior still needs verification with authorized test identities. The prior immutable Ruleset was retrievable during publication and remains the reviewed rollback target. A rollback would require separate authorization.

## Initial publication preflight before CLI sign-in

The founder approved the exact candidate `rules-candidates/d43d-chat-blocks.rules` for project `beaming-multiplexer-qsmzh`, named database `ai-studio-p2pswap-dd0d3ce1-74df-4783-ac3d-28766ee593b1`. At `2026-11-20T16:51:54.027Z` (21:51:54 on November 20 in Tashkent), the Firebase Console returned the active release and its linked immutable Ruleset:

| Item                           | Preflight result                                                                                                                                                                                                                                               |
| ------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Active release                 | `projects/beaming-multiplexer-qsmzh/releases/cloud.firestore/ai-studio-p2pswap-dd0d3ce1-74df-4783-ac3d-28766ee593b1`                                                                                                                                           |
| Active Ruleset                 | `06efd019-b33e-4915-be78-e4f655588772`                                                                                                                                                                                                                         |
| Release last updated           | `2026-10-16T10:29:09.035687Z`                                                                                                                                                                                                                                  |
| Attachment                     | `firestore.googleapis.com/projects/617480624840/databases/ai-studio-p2pswap-dd0d3ce1-74df-4783-ac3d-28766ee593b1`                                                                                                                                              |
| Verified active source SHA-256 | `9dc33a89c183f579411e7059d37d3d2dfe803f6818d27e4e438d84a9d206f5a5`, byte hash matches the archive                                                                                                                                                              |
| Candidate SHA-256              | `3770c23c8d265d48c9dc099791999278bb6893f7515ab02061488512a6103fa9`                                                                                                                                                                                             |
| Candidate delta                | Exact five-line insertion shown below, independently verified by byte comparison                                                                                                                                                                               |
| Rollback source                | The prior immutable Ruleset is retrievable and matches the archived attachment, creation time and source hash. The reviewed rollback remains available subject to separate authorization.                                                                      |
| Publisher credential           | Unavailable. The installed Firebase CLI reported zero authenticated accounts. No Google Cloud CLI or Application Default Credentials were available to the shell. The Console session supplied policy read access. Publisher permissions were not established. |
| New active Ruleset             | None. Ruleset creation and release update were not attempted.                                                                                                                                                                                                  |

The [MVP-1 cleanup report](MVP1_LEGACY_SETTLEMENT_CLEANUP_REPORT.md) supersedes the historical regression blocker recorded below. Verified the original emulator logs and compared the tested Rules, backend and suite source with the current workspace. The chat test copy differed only in formatting. The final logs show **50 chat-consent**, **93 backend** and **21 standard Firestore** tests passing with zero failures or skips. The archived baseline and candidate each compiled and passed **46 Rules and SDK tests**, including owner access, outsider denial, bounded lists and client-write denial. The containment suite was also rerun in this preflight with **34 passes**, included in the recorded backend total. No repository configuration, Rules or user data was changed.

**Live behavior verification is pending.** Verify bounded owner reads and outsider denial using existing authorized synthetic identities. Client write denial was verified in the emulator. Use a non-writing policy evaluation for any live check of that denial. The five-line patch preserves the legacy policy elsewhere, including the risks recorded in D4.3G. Public beta remains NO-GO.

### Manual check for Alo and Muhammadqodir

1. After the published digest is confirmed, open PeerSwap in separate signed-in browser sessions and go to **Hamkorlar / Discover** as each user.
2. Clear skill, language and proficiency filters. Confirm each eligible account can find the other. Use **Load more** if the other profile is beyond the loaded page.
3. Reload Discover in both sessions and check again. If a session already has an excluded blocked profile, verify it stays excluded.
4. If discovery fails, report which direction failed and whether the UI showed a permission error, empty results or a loading error. Use separate authorization for any account-level diagnosis.

## Target and preflight

| Item                               | Verified value                                                                                                       |
| ---------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Firebase project                   | `beaming-multiplexer-qsmzh` (number `617480624840`)                                                                  |
| Named database                     | `ai-studio-p2pswap-dd0d3ce1-74df-4783-ac3d-28766ee593b1`                                                             |
| Release resource                   | `projects/beaming-multiplexer-qsmzh/releases/cloud.firestore/ai-studio-p2pswap-dd0d3ce1-74df-4783-ac3d-28766ee593b1` |
| Active immutable Ruleset           | `projects/beaming-multiplexer-qsmzh/rulesets/06efd019-b33e-4915-be78-e4f655588772`                                   |
| Active release update time         | `2026-10-16T10:29:09.035687Z`                                                                                        |
| Active and archived source SHA-256 | `9dc33a89c183f579411e7059d37d3d2dfe803f6818d27e4e438d84a9d206f5a5`                                                   |
| Candidate SHA-256                  | `3770c23c8d265d48c9dc099791999278bb6893f7515ab02061488512a6103fa9`                                                   |

Reviewed `AGENTS.md`, the dirty Git status, the P0 investigation report, the D4.3G security review and rollback checklist, and the exact candidate in `rules-candidates/d43d-chat-blocks.rules`. Preserved the existing working tree, including the broader Rules file and Demo Day evidence.

At `2026-11-20T16:25:33.376Z`, a fresh Firebase Console reload returned HTTP 200 for the exact named release and linked Ruleset. The attachment point matched project number `617480624840` and the named database. Browser SHA-256 of the only source file, `firestore.rules` (11,706 UTF-8 bytes), matched the archived source. The release name, Ruleset identity, creation time and update time matched the reviewed D4.3G evidence. The active source still lacks a `chat_blocks` match. This used the existing signed-in Console session for policy metadata and source only.

The candidate is exactly the following insertion into the baseline. The emulator preflight verified the generated candidate matches the existing candidate bytes and pinned digest. All source outside the five added lines is identical to the active baseline.

```diff
     match /profiles/{userId} {
+      match /chat_blocks/{peerUid} {
+        allow get: if isOwner(userId);
+        allow list: if isOwner(userId) && request.query.limit <= 50;
+        allow write: if false;
+      }
       allow read: if isSignedIn();
```

## Historical checks before MVP-1 cleanup

The original D4.3F launcher exited before spawning an emulator because it pins a historical hash of the separate local `firestore.rules`. Its current hash is `d3dfeb74740f91016ea511c4d45736b8fcfb8914771f9ea646d96a5773952542`. The archived baseline, live release and candidate matched their independent pins. I used a temporary copy of the launcher that pinned the current local file solely as a preservation check and drained Java output asynchronously. The listener policy, baseline and candidate, SDK test code and assertions were kept intact.

| Check                                     | Result                                                                                                                                                                  |
| ----------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Firestore Rules compilation               | Both archived and candidate sources compiled in the pinned Firestore 1.22.0 emulator                                                                                    |
| Archived baseline                         | 46 passed, 0 failed. Owner denial matched the baseline expectation                                                                                                      |
| Candidate                                 | 46 passed, 0 failed, including 42 Rules cases and four application SDK cases                                                                                            |
| Owner access                              | Own get and bounded lists at 1 and 50 passed, including empty and populated lists, pagination and exclusion of blocked profiles through the existing application helper |
| Denial cases                              | Anonymous, outsider and admin-other-owner reads, missing limit, limit 51, collection-group and deeper queries, and client writes were denied as expected                |
| Rules parity                              | Existing profile grants, representative legacy chat and private-chat decisions, and the covered financial/session-related decisions matched both policies               |
| Local isolation                           | Disposable loopback demo projects, pinned emulator, stable listener checks, empty SDK external-attempt records and verified cleanup                                     |
| Current application chat-consent suite    | 50 passed, 4 failed, 0 skipped. The four failures are legacy calendar settlement expectations                                                                           |
| Current session and financial containment | 37 passed, 0 failed, 0 skipped                                                                                                                                          |
| Prepared commands                         | Both PowerShell blocks parsed locally. The candidate source survived JSON encoding and decoding with the same SHA-256                                                   |

Rule test results and launcher metadata are under `%TEMP%/peerswap-hotfix-rules-14tjuv81/2026-11-20T16-26-30-478Z-9bee1d/`. The initial launcher refusal is in `docs/evidence/d43f/2026-11-20T16-25-44-354Z-fbc3f2/environment.json`. The full existing chat suite uses the current repository Rules and a disposable Node 22 build of Functions. It runs separately because the candidate preserves the live policy's existing default denials for newer chat collections.

The first full chat run recorded 48 passes and six failures. Two were caused by an omitted `src/lib/private-message-history.ts` in the temporary workspace. Copying that existing helper and rerunning the entire suite resolved both. The remaining four cases at lines 1405, 1440, 1449 and 1464 of `test/chat-consent.emulator.mjs` expect enabled calendar settlement. Fresh Functions source rejects these calls with `failed-precondition` and reason `MVP1_FINANCIAL_SESSION_DISABLED`. Chat consent, recipient privacy and related message checks passed. The 37 current containment tests confirm the intentionally closed financial policy. The full suite remains red under the required gate. No test assertions were edited or filtered.

Final full-suite output is in `%TEMP%/peerswap-hotfix-chat-2XEHg1/test.log`. The preliminary run is in `%TEMP%/peerswap-hotfix-chat-xcvAE1/test.log`. Cleanup left no listeners on the two test sets' fixed ports. Repository additions are this report and the initial launcher's preflight refusal record.

## Publication and rollback procedure

This procedure records the guarded request sequence for review. Publication used the equivalent requests with the authenticated Firebase CLI session. The commands below still contain the original baseline guard and will stop if rerun against the new active release.

Use the Firebase Rules REST API with an already authorized operator's OAuth session. The following PowerShell 7.5+ commands use an in-memory `$rulesHeaders` from that session. Keep its value out of output and saved evidence. Run the two writes as separate steps with the intervening verification. [Ruleset creation](https://firebase.google.com/docs/reference/rules/rest/v1/projects.rulesets/create), [release PATCH](https://firebase.google.com/docs/reference/rules/rest/v1/projects.releases/patch).

```powershell
$api = 'https://firebaserules.googleapis.com/v1'
$project = 'beaming-multiplexer-qsmzh'
$database = 'ai-studio-p2pswap-dd0d3ce1-74df-4783-ac3d-28766ee593b1'
$releaseName = "projects/$project/releases/cloud.firestore/$database"
$oldRuleset = "projects/$project/rulesets/06efd019-b33e-4915-be78-e4f655588772"
$candidateHash = '3770c23c8d265d48c9dc099791999278bb6893f7515ab02061488512a6103fa9'
$baselineHash = '9dc33a89c183f579411e7059d37d3d2dfe803f6818d27e4e438d84a9d206f5a5'
$attachment = "firestore.googleapis.com/projects/617480624840/databases/$database"
$candidateFile = (Resolve-Path -LiteralPath 'rules-candidates/d43d-chat-blocks.rules').Path

function Get-SourceHash($ruleset) {
    $files = @($ruleset.source.files)
    if ($files.Count -ne 1 -or $files[0].name -cne 'firestore.rules') {
        throw 'Unexpected Ruleset source file list'
    }
    $bytes = [Text.Encoding]::UTF8.GetBytes($files[0].content)
    return [Convert]::ToHexString([Security.Cryptography.SHA256]::HashData($bytes)).ToLowerInvariant()
}

function Assert-BaselineRelease {
    $live = (Invoke-WebRequest -Uri "$api/$releaseName" -Headers $rulesHeaders -ErrorAction Stop).Content |
        ConvertFrom-Json -DateKind String
    if ($live.name -cne $releaseName -or $live.rulesetName -cne $oldRuleset -or
        $live.createTime -cne '2026-10-14T03:51:02.021976Z' -or
        $live.updateTime -cne '2026-10-16T10:29:09.035687Z') {
        throw 'Named release identity changed'
    }
    $prior = (Invoke-WebRequest -Uri "$api/$oldRuleset" -Headers $rulesHeaders -ErrorAction Stop).Content |
        ConvertFrom-Json -DateKind String
    if ($prior.name -cne $oldRuleset -or $prior.attachmentPoint -cne $attachment -or
        $prior.createTime -cne '2026-10-16T10:29:08.485295Z' -or
        (Get-SourceHash $prior) -cne $baselineHash) {
        throw 'Baseline Ruleset identity or content changed'
    }
}

# Step 1. Run only with explicit publication approval and verified release prerequisites.
Assert-BaselineRelease
$candidateBytes = [IO.File]::ReadAllBytes($candidateFile)
$fileHash = [Convert]::ToHexString([Security.Cryptography.SHA256]::HashData($candidateBytes)).ToLowerInvariant()
if ($fileHash -cne $candidateHash) { throw 'Candidate SHA-256 changed' }
$createBody = @{ attachmentPoint = $attachment; source = @{ files = @(@{
    name = 'firestore.rules'
    content = [Text.Encoding]::UTF8.GetString($candidateBytes)
}) } } | ConvertTo-Json -Depth 8 -Compress
$created = Invoke-RestMethod -Method Post -Uri "$api/projects/$project/rulesets" -Headers $rulesHeaders -ContentType 'application/json; charset=utf-8' -Body $createBody -ErrorAction Stop

# Step 2. Verify the immutable candidate, then update only the named release.
if ($created.name -cnotmatch "^projects/$project/rulesets/[0-9a-f-]{36}$") {
    throw 'Unexpected new Ruleset resource'
}
$new = Invoke-RestMethod -Method Get -Uri "$api/$($created.name)" -Headers $rulesHeaders -ErrorAction Stop
if ($new.name -cne $created.name -or (Get-SourceHash $new) -cne $candidateHash -or
    $new.attachmentPoint -cne $attachment) {
    throw 'New Ruleset identity, hash or attachment mismatch'
}
Assert-BaselineRelease
$patchBody = @{ release = @{ name = $releaseName; rulesetName = $new.name }; updateMask = 'rulesetName' } | ConvertTo-Json -Depth 5 -Compress
$published = Invoke-RestMethod -Method Patch -Uri "$api/$releaseName" -Headers $rulesHeaders -ContentType 'application/json; charset=utf-8' -Body $patchBody -ErrorAction Stop
```

Read back the named release and its linked Ruleset. Require the new Ruleset identity, attachment point, single source file and candidate digest to match. Confirm the five-line diff from the archived source. Record propagation and verify owner success and outsider denial with separately authorized test identities. The source diff establishes preservation of financial and session policy, and the emulator results cover representative decisions. Live authorization after publication remains pending.

### Rollback

The fresh read verified the exact prior Ruleset, attachment and hash. If verification after publication fails, obtain separate rollback authorization and read the named release again. Require it still references this rollout's exact new Ruleset. Re-fetch `$oldRuleset` and verify its attachment and baseline hash. With exclusive release control still in place, use the same exact PATCH endpoint and body shape with `rulesetName = $oldRuleset`. Re-read the release and linked source and verify both against the saved baseline. Reverting restores the Discover owner-block denial. The rollback has been verified against the saved source identity and API contract. A live rollback has not been rehearsed. [Reviewed D4.3G rollback checklist](evidence/d43g/rollback-checklist.md).

```powershell
# Run only with separate rollback approval and the verified rollout Ruleset in $new.name.
$current = Invoke-RestMethod -Method Get -Uri "$api/$releaseName" -Headers $rulesHeaders -ErrorAction Stop
$saved = Invoke-RestMethod -Method Get -Uri "$api/$oldRuleset" -Headers $rulesHeaders -ErrorAction Stop
if ($current.name -cne $releaseName -or -not $new.name -or $current.rulesetName -cne $new.name -or
    $saved.name -cne $oldRuleset -or $saved.attachmentPoint -cne $attachment -or
    (Get-SourceHash $saved) -cne $baselineHash) {
    throw 'Rollback preflight identity or source mismatch'
}
$rollbackBody = @{ release = @{ name = $releaseName; rulesetName = $oldRuleset }; updateMask = 'rulesetName' } | ConvertTo-Json -Depth 5 -Compress
$restored = Invoke-RestMethod -Method Patch -Uri "$api/$releaseName" -Headers $rulesHeaders -ContentType 'application/json; charset=utf-8' -Body $rollbackBody -ErrorAction Stop
```

## Expected behavior, manual verification and residual risks

The patch lets each authenticated owner load their own private block projection, allowing Discover to proceed with directory filtering after the read succeeds. Outsider reads and all client block writes remain denied. The diff preserves the active private-chat denials and legacy financial/session behavior. D4.3G records broader legacy authorization gaps that remain outside this hotfix. Public beta remains NO-GO.

Manual discovery remains pending for Alo and Muhammadqodir. After publication and propagation, ask the founder to verify that both accounts can find the other, clearing filters restores eligible results, profiles remain visible after reload and existing blocked profiles stay excluded. Separate authorization is required for diagnostic access to either account.
