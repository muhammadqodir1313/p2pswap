# Research reviewer notes · v2-sql-studio-join

**Misconception-specific feedback.** If a zero-order customer has count one, distinguish the preserved left row from a non-null right key. If the customer disappears, locate the right-side filter.

Restricted authoring material. Keep this file outside public builds and learner handouts. Directory separation is organizational only; this research repository is unsuitable for operational secrets.

**Expected reasoning and diagnosis.** Five rows, three for A and one each for B/C. Group by customer key and count non-null right-hand order keys. Check the zero-order case and preserve the left population. A WHERE predicate on right rows can inadvertently discard unmatched customers.

**Feedback sequence.** Ask the learner to identify the first step where observed evidence differs from the prediction. Give a counterexample on a fresh input, then ask for a corrected explanation without revealing a hidden item. Require both knowledge checks, a valid independent artifact and explicit handling of the stated edge. Use the worked example for feedback only. For transfer, change a value, ordering or audience constraint and request a new prediction before revealing feedback. Accept any equally valid implementation or reasoned design that meets these criteria. Reviewer judgment and synthetic cases here are proposals for future validation.

**Expected transfer result.** Two customers remain. D changes from one to zero; E stays at zero. The joined order columns are NULL.

**Transfer evidence / kutiladigan dalil.** Ikki mijoz saqlanadi. D uchun sanoq 1 dan 0 ga tushadi, E uchun 0 qoladi; ikkala buyurtma ustuni ham NULL.
