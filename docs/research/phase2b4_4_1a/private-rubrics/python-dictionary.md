# Research reviewer notes · v2-python-studio-dictionary

**Misconception-specific feedback.** If only the last value survives, ask the learner to point to the read of the prior total. If unseen and zero are conflated, inspect membership separately.

Restricted authoring material. Keep this file outside public builds and learner handouts. Directory separation is organizational only; this research repository is unsuitable for operational secrets.

**Expected reasoning and diagnosis.** 5 versus 7. A zero row establishes observation. Require accumulating old value before writing, empty mapping for empty input and order-invariant totals. Reject relying on printed dictionary order.

**Feedback sequence.** Ask the learner to identify the first step where observed evidence differs from the prediction. Give a counterexample on a fresh input, then ask for a corrected explanation without revealing a hidden item. Require both knowledge checks, a valid independent artifact and explicit handling of the stated edge. Use the worked example for feedback only. For transfer, change a value, ordering or audience constraint and request a new prediction before revealing feedback. Accept any equally valid implementation or reasoned design that meets these criteria. Reviewer judgment and synthetic cases here are proposals for future validation.

**Expected transfer result.** Y=1, X=2; Z absent. A default read through get does not insert a key.

**Transfer evidence / kutiladigan dalil.** Y=1, X=2, Z mavjud emas. Mavjud bo‘lmagan kalit uchun 0 qaytaruvchi o‘qish lug‘atga Z ni kiritmaydi.
