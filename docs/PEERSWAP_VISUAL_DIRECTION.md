# Proposed direction — O‘rganish daftari

**Review proposal, Stage 4.1. Not implemented or approved by implication.**

PeerSwap should feel like a personal learning notebook with a useful exchange desk:
editorial titles, precise interface text, paired teaching/learning information and
an agenda that suggests the next real action. It should not resemble a company KPI console.

## One coherent direction

Retain #0B0B0C, #FFFFFF and #C6F432 from actual project tokens and SVG assets.
Working pages keep an off-white canvas and crisp white surfaces; midnight anchors
navigation. Lime indicates a primary action/current selection rather than outlining
every card. Keep the existing semantic colors and explicit labels for errors/warnings.

Propose **Newsreader** for short personal/editorial titles and **Manrope** for UI,
not for every paragraph. The serif continues the public page's existing editorial
accent without copying its hero. Both licenses were verified as SIL OFL1.1:
[Newsreader](https://github.com/google/fonts/blob/main/ofl/newsreader/OFL.txt),
[Manrope](https://github.com/google/fonts/blob/main/ofl/manrope/OFL.txt).
No font files were downloaded or installed. Self-hosting, Uzbek glyph checks,
fallback metrics and measured payload budgets are Stage 4.2 prerequisites.

Use square-ended rules and 10–14px working-card radii, reserving round shapes for
avatars and small skill chips. Elevation is restrained. Prefer open groups and
dividers to nested cards. No gradient borders, floating orbs or decorative icon rows.

## Dashboard composition

1. A concise personal opening and one context-aware action: finish skills when
   genuinely missing, otherwise find a peer or manage the next actual session.
2. A roughly 2:1 editorial split on desktop: agenda/current exchanges on the left;
   offered/wanted skills and the PeerPoint account ledger on the right.
3. Peer recommendations form a separate, open section beneath. Show what each side
   can teach, not only a score. Use the existing result labels and actual profiles.
4. Empty agenda is compact and actionable; it does not become the biggest object.
   No generic statistic-card grid. Completed/pending totals can be small labeled
   facts derived from existing sessions, never animated fabricated numbers.

On mobile the order is action → next session/agenda → learning interests → peers →
account details. Do not make users horizontally swipe a row of disconnected cards.

## Screen-specific character

| Screen | Composition and interaction |
|---|---|
| Navigation | Persistent dark desktop rail with visible labels, optional icon collapse; compact named mobile Sheet. Preserve routes/admin guard and focus restoration. |
| Profile | A personal identity header, then offered/wanted skills as complementary groups. Editing stays ordinary and accessible; changing a tab must not discard drafts. |
| Discovery | Search and useful filters first. Peer previews show the exchange relationship; the guided prompt becomes an optional route within the same screen. |
| Matching | Explain “what you can teach / what you can learn” using actual matching output. Preserve duplicate-request guards and quota decisions. |
| Chat | Quiet chronological messages, readable time labels and stable composer. Native overflow first; no automatic replay on Firestore snapshots or fake presence. |
| Sessions/calendar | Agenda-led rows with clear dates, partner and labeled state; a week view remains available using the same authorized data. |
| PeerPoints/plans | Compact ledger for balance/allocation/usage; comparison rows for plans, explicit pending upgrade behavior. No invented checkout. |

## Curated foundation and motion

Primary foundation: existing **shadcn/ui + Radix** primitives, not a wholesale kit.
Primary motion: current **native WAAPI + CSS transitions**, avoiding a second engine
unless a later isolated need is demonstrated. App feedback 150–200ms; tabs/drawers
180–240ms; task-page arrival 200–280ms. Reduced motion settles immediately. The
approved long public reveals remain untouched and do not become app choreography.

## References and limits

Inspected official [Linear features](https://linear.app/features) for information
density and [Notion sidebar guidance](https://www.notion.com/help/navigate-with-the-sidebar)
for predictable navigation. These are principles, not copied proprietary assets.
No logged-in Linear/Notion product inspection is claimed. Raycast/Arc/Read.cv/Are.na
were suggestions in the brief, not sources claimed inspected in this pass.
Figma Community was blocked by robots policy; no community asset/license is inferred.

## Review decisions

Review the notebook direction, proposed typography, agenda-first dashboard order,
light workspace/dark navigation split and the component choices in the registry.
Only after this direction and registry are reviewed should Stage 4.2 begin.
Success will be judged with actual data, keyboard/focus behavior and before/after
screenshots, not by adding more shadows or effects.
