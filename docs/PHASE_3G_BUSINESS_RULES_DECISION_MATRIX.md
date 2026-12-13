# Phase 3G business decisions

Prepared before implementation. Every proposed policy is PENDING finance/product approval. Existing stabilization tests explicitly expect requested bookings to settle. The current request withholds activation of new financial semantics.

| Dimension | Current behavior / evidence | Risk and proposed policy | Compatibility / tests |
|---|---|---|---|
| Status | calendar.ts accepts requested, confirmed, in_progress | Restrict to approved accepted states | Requested clients affected; each status |
| Start | No time check | Deny before server-authoritative start | Future/exact start |
| End | No time check | Decide whether end must pass | During/exact end/after |
| Timezone | Schedule ignored | Require unambiguous timestamp/offset; compare instants | Missing/invalid/timezone |
| Version | No epoch | Bind actor/time to server revision | Schema approval required; stale/current |
| Reschedule | Rules allow time edits; flags survive | Increment server revision and require new evidence | Preserve old evidence; race/restore old schedule |
| Cancellation | Denied unless ledger already exists | Preserve no-transfer replay; review contradictory records | Cancel/settle race |
| Dispute | Status denied without ledger | Freeze new settlement under agreed dispute contract | Flags versus status |
| No-show | Status denied; independent flags ignored | Define complete no-show contract | Status/flag contradiction |
| Historical flags | Bare true trusted | Quarantine missing actor/time/version provenance | Offline review; no backfill |
| Ledger | calendar_<id> existence short-circuits; content unchecked | Validate roles/amount/reference before reporting success | Existing malformed ledgers need review |
| Retry | sessionId identity; action ID ignored | Preserve key; decide version binding | Same/different action IDs |
| Concurrency | Slot, ledger and profiles transacted | Preserve atomic conservation | Two callers/cancel/reschedule |
| Refund | No calendar reversal handler found | Separate approved compensation contract | No reversal schema invented |
| Moderator | Calendar has no outsider admin bypass; swap admin separate | Decide exceptional calendar authority | Admin outsider denial |
| Eligibility | Profiles read on settlement; activity ignored | Decide eligible participant contract | Missing/disabled profiles |

Each row requires finance/product/security approval, plus schema/history review where applicable. None is APPROVED by earlier architecture proposals. Tests characterize current behavior and document pending target regressions.
