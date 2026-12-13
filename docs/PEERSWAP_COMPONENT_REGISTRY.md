# Curated component registry — Stage 4.1

**12 evaluated candidates: eight recommended, four deferred.** Selection means a
review recommendation, not an installed redesign. One foundation: existing shadcn/
Radix. No new packages or external source were copied during research.

## Provenance and shared requirements

C01–C10 are original component names from **shadcn/ui, shadcn and contributors**.
Their source license is [MIT](https://github.com/shadcn-ui/ui/blob/main/LICENSE.md).
Radix primitives are by **WorkOS/contributors**, also
[MIT](https://github.com/radix-ui/primitives/blob/main/LICENSE).
Local React/TS/Tailwind implementations and current official usage docs were
inspected. Compatibility means reuse/adapt installed source, not blindly run the
latest registry CLI; current docs may expose APIs absent from this checkout.

All selected controls require Uzbek accessible names, keyboard/focus behavior,
reduced motion, contrast, disabled/loading/error states and SSR/hydration testing.
Performance notes below are qualitative, not measured bundle-size promises.

## C01 — Sidebar · recommended for Stage 4.2

- Source: [Sidebar](https://ui.shadcn.com/docs/components/radix/sidebar).
- Existing: `ui/sidebar.tsx`; AppHeader currently uses horizontal navigation.
- Dependencies/compatibility: React context/state, local Sheet, Tooltip, Button,
  Separator and mobile hook; already present in the project.
- Why/adaptation: stable labeled navigation, not a template dashboard. Adapt widths,
  dark palette, active route and admin guard; review cookie/shortcut behavior.
- Accessibility: icon-collapse names/tooltips, current page, named toggle; focus must
  not be lost when resizing or navigating. Mobile trap belongs to Sheet.
- Impact/status: small state/CSS/layout work, no new dependency planned; available
  but not mounted. Composition and source inspected, no sidebar redesign integrated.

## C02 — Sheet · recommended for Stage 4.2

- Source: [Sheet](https://ui.shadcn.com/docs/components/radix/sheet), underlying
  [Radix Dialog](https://www.radix-ui.com/primitives/docs/components/dialog).
- Existing: `ui/sheet.tsx`; deps `@radix-ui/react-dialog`, cva, local utilities.
- Why/adaptation: compact mobile navigation with incumbent route links; retain
  actual exports and add Title/Description in Uzbek. No iframe/menu engine.
- Accessibility: modal focus trap, Escape, restored trigger focus, background inert.
- Impact/status: existing dependency and portal; animate transform/opacity only.
  Official live demo opened/dismissed via Playwright and restored trigger focus.
  Existing source available; mobile workspace integration proposed, not implemented.

## C03 — Tabs · recommended for later task groups

- Source: [Tabs](https://ui.shadcn.com/docs/components/radix/tabs).
- Existing: `ui/tabs.tsx`, used by sessions/dashboard; Radix Tabs already installed.
- Why/adaptation: retain familiar task grouping; unify indicator/spacing rather than
  replace it with timed tabs. Preserve values and mounted form drafts.
- Accessibility: arrow-key movement, selected/tab-panel association, visible focus.
- Impact/status: negligible styling/state delta expected; no fresh list replay.
  Already integrated; visual adaptation only after relevant stage review.

## C04 — Avatar · recommended for identities

- Source: [Avatar](https://ui.shadcn.com/docs/components/radix/avatar).
- Existing: `ui/avatar.tsx`; current profile also has custom initials.
- Dependencies: installed Radix Avatar; React/TS/Tailwind compatible.
- Why/adaptation: unify actual profile identity/fallback sizes; no synthetic people.
  Use existing Image/Fallback exports, not newer documented badge/group APIs blindly.
- Accessibility: useful alt text or decorative treatment beside the same visible name.
- Impact/status: small, no avatar network fetch without a real supplied image;
  primitive available, identity consolidation proposed.

## C05 — Combobox · deferred pending dependency/API review

- Source: [Combobox](https://ui.shadcn.com/docs/components/radix/combobox).
- Existing: no local `combobox.tsx`; skill search already has working catalog/custom flows.
- Current docs expose an items/ComboboxInput family absent from the checkout. Do not
  assume the old Popover+Command composition and current API are interchangeable.
- Why/requirements: potentially helpful skill suggestions, but must preserve multi-
  selection/custom entries, labels, active descendant and Escape behavior.
- Impact/status: dependency/implementation cost not established; **not selected**.
  Consider existing Command/Popover first. No install command proposed or run.

## C06 — Command · recommended conditionally for skill lookup

- Source: [Command](https://ui.shadcn.com/docs/components/radix/command).
- Existing: `ui/command.tsx`; wraps installed `cmdk` by Dip/Paco Coursey. Its local
  `node_modules/cmdk/LICENSE.md` was read (MIT).
- Why/adaptation: searchable catalog suggestions where they improve the existing
  skill picker; not a new global command palette or invented backend search.
- Accessibility: listbox keyboard selection, named input, no-match text, focus return.
- Impact/status: reuse existing dependency; bound rendered suggestions for large
  catalogs. Available primitive; no picker replacement performed.

## C07 — Progress · recommended for real weekly usage only

- Source: [Progress](https://ui.shadcn.com/docs/components/radix/progress).
- Existing: `ui/progress.tsx`; installed Radix Progress.
- Why/adaptation: clarify finite allowance/remaining usage; show Pro unlimited as
  text, not a fabricated percentage. Keep balance a separately named value.
- Accessibility: associated label, numeric meaning, no color-only explanation.
- Impact/status: one bounded transform on updates, no counting loop. Existing
  primitive; data-driven account-ledger adaptation proposed.

## C08 — Skeleton · recommended for truthful loading

- Source: [Skeleton](https://ui.shadcn.com/docs/components/radix/skeleton).
- Existing: `ui/skeleton.tsx`, AppLoading and profile queries. Plain React/CSS;
  no additional Radix dependency required for this component.
- Why/adaptation: preserve final content dimensions; distinguish loading from zero
  and failure without inventing quota/balance values.
- Accessibility: one named parent status, decorative placeholders, static reduced motion.
- Impact/status: low CSS cost, remove after query settles; already used, consistency
  improvements recommended rather than a new loader package.

## C09 — Scroll Area · deferred

- Source: [Scroll Area](https://ui.shadcn.com/docs/components/radix/scroll-area).
- Existing: local primitive and installed Radix package; chat uses native overflow.
- Why/requirements: could bound sidebar/history; preserve native touch, keyboard,
  bottom anchoring and unread position. No scroll hijacking or snapshot replay.
- Impact/status: extra wrapper/listeners over sufficient native scrolling. Prefer
  current native overflow until a concrete need is demonstrated; **not selected**.

## C10 — Alert Dialog · recommended for existing consequential actions

- Source: [Alert Dialog](https://ui.shadcn.com/docs/components/radix/alert-dialog).
- Existing: `ui/alert-dialog.tsx`, installed Radix Alert Dialog.
- Why/adaptation: consistent confirmation where an existing lifecycle action needs
  it; do not add interruption to routine navigation or ordinary profile editing.
- Accessibility: named consequence, cancel focus, destructive label, focus restore.
- Impact/status: existing portal dependency; one bounded transition. Available;
  adaptation remains stage-specific, preserving all action handlers.

## C11 — Dialog, Animate UI · deferred alternative

- Source: [Dialog](https://animate-ui.com/docs/primitives/radix-ui/dialog).
- Creator/library: Skyleen / Animate UI; repository copyright Elliot Sutton.
- License: [MIT + Commons Clause](https://github.com/imskyleen/animate-ui/blob/main/LICENSE.md),
  **not plain MIT**. Product use is permitted subject to its terms; component
  redistribution restrictions must be retained if adopted.
- React/TS/Tailwind, Motion and Animate UI primitives; not currently installed.
- Why/requirements: documented interrupted/reduced-motion transitions are useful
  references, but focus trap/labels must remain Radix-correct.
- Impact/status: a second animation layer for a problem already covered locally.
  Official docs/source excerpt/license inspected; **not selected or copied**.

## C12 — Input by Galahhad, Uiverse · deferred visual reference

- Exact source: [Input by Galahhad](https://uiverse.io/Galahhad/breezy-wolverine-23).
- Creator: Galahhad/Galahad. Component page states MIT with attribution notice.
- Compatibility/deps: HTML/CSS preview; no library dependency; React ref/controlled
  behavior and accessible validation would need to use the existing local Input.
- Why/requirements: a compact search silhouette is relevant, but visible labels,
  clear focus, native email validation and 44px targets outrank styling novelty.
- Impact/status: public preview/metadata/license inspected; full copy-pane source
  not extracted. **Not selected/copied**; no accessibility certification claimed.

## Other sources and gaps

[Vengeance UI](https://www.vengenceui.com/) and
[ForgeUI animated form](https://forgeui.in/components/animated-form) were reviewed
as catalogs/docs; no component-level license approval is inferred, no source copied.
[Uilora](https://www.uilora.com/) requires login for free source and licenses paid
effects; no gated source accessed. Figma Community fetch was denied by robots policy.
Use the verified existing foundation instead. No “component inspected” claim is made
for Raycast/Arc/Read.cv/Are.na or inaccessible Figma assets.

## Integration gate

Review eight recommended components and four deferrals with the visual direction.
Next stage must retain license notices, map only existing local exports, verify
React19/TanStack SSR/focus, measure emitted bundle delta, and test reduced motion.
No new installation or replacement of authentication/state management is authorized
by a component recommendation. No Stage 4.2 implementation has begun under this brief.
