# Research reviewer notes · v2-cpp-studio-debug

**Misconception-specific feedback.** If the last item disappears, ask for the largest valid index and the value of the loop predicate there. A run without a crash is insufficient proof.

Restricted authoring material. Keep this file outside public builds and learner handouts. Directory separation is organizational only; this research repository is unsuitable for operational secrets.

**Expected reasoning and diagnosis.** 1. Unsigned subtraction can wrap at zero; for positive sizes the last valid element is skipped. Accept range-for or strict less-than. For [], [-4], [2,-1,0,-2] expect 0,1,2. Reject a patch that merely suppresses the crash.

**Feedback sequence.** Ask the learner to identify the first step where observed evidence differs from the prediction. Give a counterexample on a fresh input, then ask for a corrected explanation without revealing a hidden item. Require both knowledge checks, a valid independent artifact and explicit handling of the stated edge. Use the worked example for feedback only. For transfer, change a value, ordering or audience constraint and request a new prediction before revealing feedback. Accept any equally valid implementation or reasoned design that meets these criteria. Reviewer judgment and synthetic cases here are proposals for future validation.

**Expected transfer result.** Counts are 1 then 2. A loop skipping the final item fails the second case.

**Transfer evidence / kutiladigan dalil.** Avval 1, keyin 2. Oxirgi element tashlab ketilgan yechim ikkinchi natijani bera olmaydi.
