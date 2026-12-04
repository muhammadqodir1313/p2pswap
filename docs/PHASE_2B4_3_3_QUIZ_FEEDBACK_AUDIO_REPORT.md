# Quiz feedback and audio

Phase 2B.4.3.3 · 26 November 2026

## State and presentation

An editable selection retains PeerSwap’s normal lime treatment. Submission enters Checking and disables duplicate input while the existing evaluator runs. A trusted answer outcome alone sets the semantic state. Changing questions or leaving the visible workspace invalidates pending UI feedback. A lost response retains the same signed attempt and answer in memory for the existing idempotent resubmission. Invalid input and transport errors have independent messages. A successful verified response stays visible until Continue. A failed response offers Retry and Mistake Review.

The confirmed answer uses a tinted row, an accessible border and a check or cross. Text and ordering exercises highlight the answer group. Multiple selections highlight only submitted choices, based on the outcome for the entire submission. The renderer discloses no other correct options. Formative checks retain their existing authored explanation. Subjective checklists retain their acknowledgement. Success and error motion lasts 160 ms and 150 ms respectively and is disabled by reduced motion. A persistent polite status announces outcomes in English or Uzbek.

## Audio and preference

The original effects use sine oscillators. Success ascends from 523.25 to 783.99 Hz over a 205 ms envelope with a maximum gain of 0.065. Error descends from 392 to 293.66 Hz over a 162 ms envelope with a maximum gain of 0.047. Both use short attack and release ramps. A legitimate submit or toggle gesture lazily creates or resumes the single context. The service stops the current oscillator before playing a new one and disconnects the oscillator and gain on completion. [Web Audio API](https://www.w3.org/TR/webaudio/)

The header control has a localized label, a localized tooltip, a stable keyboard target and an exposed pressed state. Muting stops current playback and stores only the on/off device preference. Unsupported or suspended audio leaves grading, navigation and visual signals available. Resolved events are deduplicated in memory. Rendering, reloading and visiting an existing completed lesson do not call the audio service.

## Evidence and acceptance

Chrome instrumentation observed one context, one error oscillator, one success oscillator and two disconnections during the real authenticated flow. The measured peak gains matched the design envelopes. Selection, the simulated network error, reload, theme changes, replayed view and mute triggered no additional tones. The separate audio unit case passed suspended context, failing initialization and playback, gain, mute and duplicate-event checks. A browser fixture exercised the visual flow with Web Audio unavailable. These checks establish scheduled sound events. Physical playback, subjective tone preference and assistive technology speech remain unverified. [Sanitized audio evidence](evidence/phase2b4_3_3/feedback-audio.json) · [Visual report](PHASE_2B4_3_3_VISUAL_QA_REPORT.md)
