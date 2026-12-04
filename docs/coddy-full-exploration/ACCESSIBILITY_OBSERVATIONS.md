# Accessibility observations

**OBSERVED.** Search has a named dialog and combobox. Monaco exposes a named textbox with an accessibility-options shortcut. Lesson and Reference appear as a tablist. Quiz controls were exposed as buttons, the confirmation as a dialog, and expected output as a switch. The sampled line-selection rows were rendered code regions, so keyboard-equivalent interaction remains unverified. The mobile Lesson and Code controls expose pressed states.

Use native focusable options, list-based navigation, visible focus, feedback announcements and a text-mode editor fallback in PeerSwap. Do not infer full accessibility or compliance from the exposed names.
