# Research reviewer notes · v2-cpp-studio-ref

**Misconception-specific feedback.** If the caller seems to change by itself, ask the learner to mark the address each name denotes. Distinguish write permission through a reference from ownership.

Restricted authoring material. Keep this file outside public builds and learner handouts. Directory separation is organizational only; this research repository is unsuitable for operational secrets.

**Expected reasoning and diagnosis.** 7; assignment affects a copy. A const reference prevents writing through the parameter; a value copy also isolates a simple integer. Reject claims that const freezes every alias. Challenge: 0→0 false, 1→0 true; require a reference or returning and applying a replacement value.

**Feedback sequence.** Ask the learner to identify the first step where observed evidence differs from the prediction. Give a counterexample on a fresh input, then ask for a corrected explanation without revealing a hidden item. Require both knowledge checks, a valid independent artifact and explicit handling of the stated edge. Use the worked example for feedback only. For transfer, change a value, ordering or audience constraint and request a new prediction before revealing feedback. Accept any equally valid implementation or reasoned design that meets these criteria. Reviewer judgment and synthetic cases here are proposals for future validation.

**Expected transfer result.** 3. Each value call discards its modified copy. Only the reference call increments the caller.

**Transfer evidence / kutiladigan dalil.** Natija 3. Birinchi ikki chaqiruv vaqtinchalik nusxalarni o‘zgartiradi, uchinchisi asl obyektni o‘zgartiradi.
