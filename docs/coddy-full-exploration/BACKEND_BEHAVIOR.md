# Observable backend behavior

| Initial state → user action | Immediate effect | Later visible state | PeerSwap requirement | Unknown |
| --- | --- | --- | --- | --- |
| Python selected → choose SQLite from search | Confirmation names both courses | SQLite Start; done node survives reload after first completion | Explicit activate vs browse, owner-scoped stable lesson IDs | Internal enrollment records |
| Unanswered quiz → wrong Submit | Explanation and Continue | Miss reappears before Finish | Separate grading result from question advancement | Retry algorithm and persistence |
| Correct final response → Finish | Disabled in-flight state | Completion, XP, Journey return | Idempotent receipt, exact enrollment/release/generation | Coddy transaction boundaries |
| Draft → Run | Visible processing and case output | Success or ordinary syntax/runtime feedback | Separate runner job and grading adapter, sanitize diagnostics | Runtime internals and hidden cases |
| Collapsed hint → reveal | Revealed label | Still revealed on revisit | Separate hint-read state from authority | Storage and policy effects |
| One first completion → next course first completion | 2/4 mission count later visible | XP to next level fell by earned total | Eligible event ledger, deduplication and warm/cold reconciliation | Clock, achievements and public ranking updates |

Internal architecture was not probed. PHP, league recomputation, cross-device progress and certificates do not have interaction traces here.
