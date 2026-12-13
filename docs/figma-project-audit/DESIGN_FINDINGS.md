# Design findings against the product-design audit

Fresh native exports were reviewed; no design changes were made. Severity below is design-review priority, not a claim about production bugs.

| Finding | Evidence | Implication / recommendation |
|---|---|---|
| High: historical auth headlines overlap their descriptions | Original Login/Signup/Recovery PNGs | Preserve historical import; repair a reviewed V2 copy with content-driven text and correct width. This is an import defect, not proof of a React application defect |
| High: historical button labels wrap/clamp | Original Login Kir/ish; Signup CTA; recovery CTA; landing navigation/category/CTA | Rebuild action constraints and intrinsic widths; do not transfer current geometry as an approved button component |
| High: B dark navigation/action glyphs are almost invisible | B desktop sidebar and B mobile back/settings/dock icons | Reuse source SVG geometry but bind foreground to semantic theme tokens; validate icon/control contrast |
| High: mobile selected preview obscures following node | All three 390×844 exports | Test compact anchored preview collision, closed state and safe area before acceptance |
| High: mobile practice caption clips beneath bottom navigation | A/B/C mobile exports near y780 | Fix scroll/viewport/dock relationship in the experimental workspace after approval |
| Medium: C desktop preview touches/overlaps the following chapter card area | C desktop lower middle | Resolve preview-edge composition while keeping node geometry stable |
| Medium: loading buttons show forward arrow | Three button plates; C Icon default property is ArrowRight | Correct busy icon/property contract; distinguish loading from a navigational action |
| Medium: hover and pressed differences remain subtle | Button comparison | Refine affordance and focus offset; focus variants are also 2px wider than defaults in inventory |
| Medium: original expressive learning marks still missing | Three material plates use the same standard functional glyph family | Commission/draw original activity marks; keep Lucide for functional navigation |
| Medium: project lacks distinct silhouette in the plate | Project/Locked appears as same carrier plus lock | Give real project/checkpoint activities their own original form without fake rewards |
| Medium: A and C composition is highly similar | Equal 1440×900 exports | Treat as related alternatives, not three fully resolved art directions; evaluate actual craft before selection |
| Medium: Discover uses a new ps monogram rather than historical lowercase wordmark | Original landing vs V2 Discover | Decide brand treatment explicitly; do not accidentally establish a second logo |
| Medium: Discovery still starts with a large slogan and repeats action arrows | V2 Discover PNG | Product audit's task-first priority is only partly resolved; favor actual filters/results hierarchy |
| Structural: shared variables/styles absent in original | Native inventories | Historical visuals are reference, not a ready reusable library |
| Structural: Light-only semantic mode and no prototypes in V2 | Current native collection/prototype queries | Theme and interaction completion remain necessary even though Education now works |

The product-design-audit's core conclusions still hold: one coherent identity, consistent actions, original expressive assets and an explicit founder gate are needed. V2 improves editable reuse and offers distinct material carriers; it does not yet resolve all graphical/interaction weaknesses. No inflated quality or parity scores are assigned.

The original file has no Learning Journey or Discover screen. A historical Login beside V2 Journey demonstrates brand/system differences only; it is not a same-screen before/after or a product parity test. The audit’s old implementation screenshots are background evidence and were not mislabeled as original Figma frames.
