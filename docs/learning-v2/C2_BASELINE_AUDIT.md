# C.2 baseline audit

Branch `fix/stage-3-2-stabilization`, HEAD `f3c49b2`, 2,019 existing Git status rows. A before-edit status snapshot was saved in TEMP. The root AGENTS.md requires existing styles, verified component sources, keyboard, reduced motion and build checks.

| Surface | Current evidence |
| --- | --- |
| Routing | `preview.ts` enables V2 only in DEV with emulator, preview and persistence flags. C.1 refinement defaults on under V2. Course, Journey and Workspace explicitly select the HTML/CSS pilot. |
| Catalog and Journey | `LearningV2.tsx` lists Python as planned, even though a Python Foundations course already exists in the original catalog. `JourneyMapV2.tsx` and `JourneyScene.tsx` implement an existing demand WebGL graph with semantic Outline and motion fallback. |
| Curriculum | `content/expanded/python.ts` supplies five bilingual modules and 20 lessons. The release, module inventory and server answer map are already pinned. C.2 must reuse them. |
| Progress and XP | `v2/client.ts` scopes its query to the owner, generation and pilot release. V2 callables use signed attempts and private verdicts. Model B and its current release keys stay untouched. The legacy Python release and history remain separate from the proposed formative study experience. |
| Python execution | Inspected Learning source, current execution handoff and launch scripts. Found static syntax highlighting and publisher-authored snippets, not a qualified isolated interpreter. Actual execution is blocked. |
| Known C.1 limitations | Physical-device and assistive-technology claims remain unverified. Matched warm measurements showed confirmed XP and first theory over one second. The prior WebGL first-frame timing had one sample. Current Python listing gap is directly reproduced in source. |
| Existing coverage | The local demo harness registers V2/XP HTTP tests, learner Chrome, WebGL, timed paths and offline reviewer tests. Prior C.1 evidence will be distinguished from the C.2 reruns. |

The lowest-risk integration adds a local Python study edition through existing V2 route entry points. It uses published original Python explanations with supplemental formative practice. Learner code remains text. No schema, remote environment, reward lane, dependency or new feature flag is necessary.
