# Research reviewer notes · v2-sql-studio-null

**Misconception-specific feedback.** If the mean is divided by total rows, mark which rows contain a measurement. If the all-null mean becomes zero, ask whether any zero was actually observed.

Restricted authoring material. Keep this file outside public builds and learner handouts. Directory separation is organizational only; this research repository is unsuitable for operational secrets.

**Expected reasoning and diagnosis.** COUNT returns 0 and AVG returns NULL for an all-null group. Use IS NULL. The guided dataset has three rows, two measurements and sum 6. Require explicit denominators and no accidental exclusion of zero.

**Feedback sequence.** Ask the learner to identify the first step where observed evidence differs from the prediction. Give a counterexample on a fresh input, then ask for a corrected explanation without revealing a hidden item. Require both knowledge checks, a valid independent artifact and explicit handling of the stated edge. Use the worked example for feedback only. For transfer, change a value, ordering or audience constraint and request a new prediction before revealing feedback. Accept any equally valid implementation or reasoned design that meets these criteria. Reviewer judgment and synthetic cases here are proposals for future validation.

**Expected transfer result.** Row count rises from 3 to 4. Observed count remains 2 and mean remains 4.5.

**Transfer evidence / kutiladigan dalil.** Qatorlar 3 dan 4 ga oshadi; kuzatuvlar 2 va o‘rtacha 4,5 saqlanadi.
