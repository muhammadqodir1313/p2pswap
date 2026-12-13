# Research reviewer notes · v2-python-studio-report

**Misconception-specific feedback.** If the report stops at the first bad row, separate the reporting policy from parsing. If repeated runs double a total, trace where the accumulator is allocated.

Restricted authoring material. Keep this file outside public builds and learner handouts. Directory separation is organizational only; this research repository is unsuitable for operational secrets.

**Expected reasoning and diagnosis.** Two valid rows; total 2. Stale mutable state doubles counts on rerun. Require a fresh accumulator, line-numbered errors, correct valid zero handling and no exception on empty input. External I/O receives no credit.

**Feedback sequence.** Ask the learner to identify the first step where observed evidence differs from the prediction. Give a counterexample on a fresh input, then ask for a corrected explanation without revealing a hidden item. Require both knowledge checks, a valid independent artifact and explicit handling of the stated edge. Use the worked example for feedback only. For transfer, change a value, ordering or audience constraint and request a new prediction before revealing feedback. Accept any equally valid implementation or reasoned design that meets these criteria. Reviewer judgment and synthetic cases here are proposals for future validation.

**Expected transfer result.** Two valid rows total zero for A. Reject line 3 without adding a zero for X.

**Transfer evidence / kutiladigan dalil.** Ikki qator yaroqli, A ning jami 0. Uchinchi satr miqdori o‘qilmaydi. X ni nol qiymatli kuzatuv deb yozmang.
