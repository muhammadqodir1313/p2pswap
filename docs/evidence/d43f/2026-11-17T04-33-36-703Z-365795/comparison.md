# Baseline / candidate runtime comparison

Expected denials are successful security assertions. Each SDK error must be permission-denied.

| Case | Baseline expected | Baseline actual | Candidate expected | Candidate actual | Assertions |
| --- | --- | --- | --- | --- | --- |
| owner-empty-limit50 | deny | deny (permission-denied) | allow | allow | passed / passed |
| owner-populated-limit1 | deny | deny (permission-denied) | allow | allow size=1 | passed / passed |
| owner-populated-limit50 | deny | deny (permission-denied) | allow | allow size=50 | passed / passed |
| owner-pagination | deny | deny (permission-denied) | allow | allow size=50, allow size=50 | passed / passed |
| owner-unbounded-denied | deny | deny (permission-denied) | deny | deny (permission-denied) | passed / passed |
| owner-limit51-denied | deny | deny (permission-denied) | deny | deny (permission-denied) | passed / passed |
| owner-get | deny | deny (permission-denied) | allow | allow | passed / passed |
| anonymous-get-denied | deny | deny (permission-denied) | deny | deny (permission-denied) | passed / passed |
| anonymous-list-denied | deny | deny (permission-denied) | deny | deny (permission-denied) | passed / passed |
| other-get-denied | deny | deny (permission-denied) | deny | deny (permission-denied) | passed / passed |
| other-list-denied | deny | deny (permission-denied) | deny | deny (permission-denied) | passed / passed |
| admin-other-owner-get-denied | deny | deny (permission-denied) | deny | deny (permission-denied) | passed / passed |
| admin-other-owner-list-denied | deny | deny (permission-denied) | deny | deny (permission-denied) | passed / passed |
| owner-create-block-denied | deny | deny (permission-denied) | deny | deny (permission-denied) | passed / passed |
| owner-update-block-denied | deny | deny (permission-denied) | deny | deny (permission-denied) | passed / passed |
| owner-delete-block-denied | deny | deny (permission-denied) | deny | deny (permission-denied) | passed / passed |
| other-create-block-denied | deny | deny (permission-denied) | deny | deny (permission-denied) | passed / passed |
| other-update-block-denied | deny | deny (permission-denied) | deny | deny (permission-denied) | passed / passed |
| other-delete-block-denied | deny | deny (permission-denied) | deny | deny (permission-denied) | passed / passed |
| admin-create-block-denied | deny | deny (permission-denied) | deny | deny (permission-denied) | passed / passed |
| admin-update-block-denied | deny | deny (permission-denied) | deny | deny (permission-denied) | passed / passed |
| admin-delete-block-denied | deny | deny (permission-denied) | deny | deny (permission-denied) | passed / passed |
| collection-group-denied | deny | deny (permission-denied) | deny | deny (permission-denied) | passed / passed |
| nested-get-denied | deny | deny (permission-denied) | deny | deny (permission-denied) | passed / passed |
| nested-list-denied | deny | deny (permission-denied) | deny | deny (permission-denied) | passed / passed |
| profile-signed-in-read | allow | allow | allow | allow | passed / passed |
| profile-anonymous-read | deny | deny (permission-denied) | deny | deny (permission-denied) | passed / passed |
| profile-owner-name-update | allow | allow | allow | allow | passed / passed |
| profile-peer-name-update | deny | deny (permission-denied) | deny | deny (permission-denied) | passed / passed |
| profile-owner-financial-update | deny | deny (permission-denied) | deny | deny (permission-denied) | passed / passed |
| private-chat-direct-write | deny | deny (permission-denied) | deny | deny (permission-denied) | passed / passed |
| legacy-chat-participant-send | allow | allow | allow | allow | passed / passed |
| legacy-chat-outsider-send | deny | deny (permission-denied) | deny | deny (permission-denied) | passed / passed |
| private-chat-participant-read | deny | deny (permission-denied) | deny | deny (permission-denied) | passed / passed |
| legacy-chat-participant-read | allow | allow | allow | allow | passed / passed |
| legacy-chat-outsider-read | deny | deny (permission-denied) | deny | deny (permission-denied) | passed / passed |
| calendar-owner-done-legacy-policy | allow | allow | allow | allow | passed / passed |
| calendar-outsider-update | deny | deny (permission-denied) | deny | deny (permission-denied) | passed / passed |
| ledger-participant-read | allow | allow | allow | allow | passed / passed |
| ledger-outsider-read | deny | deny (permission-denied) | deny | deny (permission-denied) | passed / passed |
| ledger-normal-client-write | deny | deny (permission-denied) | deny | deny (permission-denied) | passed / passed |
| ledger-admin-legacy-policy | allow | allow | allow | allow | passed / passed |
| application-ownBlockedPeers-empty | deny | deny (permission-denied) | allow | allow size=0 | passed / passed |
| application-ownBlockedPeers-projection-pagination | deny | deny (permission-denied) | allow | allow size=41 | passed / passed |
| application-ownBlockedPeers-cross-owner-denied | deny | deny (permission-denied) | deny | deny (permission-denied) | passed / passed |
| application-partner-discovery-data-contract | profiles allow; owner-block deny | allow, allow, deny (permission-denied) | dependencies allow; blocked profile excluded | allow, allow, allow size=41 | passed / passed |
