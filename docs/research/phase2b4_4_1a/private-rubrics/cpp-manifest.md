# Research reviewer notes · v2-cpp-studio-manifest

**Misconception-specific feedback.** When totals balance but rows do not, ask which two discrepancies cancel. If a comparison stops early, ask where the unpaired tail went.

Restricted authoring material. Keep this file outside public builds and learner handouts. Directory separation is organizational only; this research repository is unsuitable for operational secrets.

**Expected reasoning and diagnosis.** First guided row omitted. Compensating differences disprove equality; unmatched trailing records disappear under truncation. Require linear scan, exact IDs, no aggregation before validation, zero lines for empty input, and a distinct failure for mismatched keys.

**Feedback sequence.** Ask the learner to identify the first step where observed evidence differs from the prediction. Give a counterexample on a fresh input, then ask for a corrected explanation without revealing a hidden item. Require both knowledge checks, a valid independent artifact and explicit handling of the stated edge. Use the worked example for feedback only. For transfer, change a value, ordering or audience constraint and request a new prediction before revealing feedback. Accept any equally valid implementation or reasoned design that meets these criteria. Reviewer judgment and synthetic cases here are proposals for future validation.

**Expected transfer result.** The order violates the precondition even if quantities match. Flag key mismatch.

**Transfer evidence / kutiladigan dalil.** Ikkala miqdor teng bo‘lsa ham yozuvlar tartibi shartga zid. Mos kelmagan kod haqida xabar qaytishi kerak.
