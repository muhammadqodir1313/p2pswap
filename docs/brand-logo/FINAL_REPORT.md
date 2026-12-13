# Brand logo — final report

Date: 12 December 2026. Branch: `fix/stage-3-2-stabilization`.

## What was asked

The founder chose logo concept v8, made with Claude, and asked for it to be used wherever the product
shows its brand. The mark joins "P" and "S" in one ligature, and the strokes run from white into lime
(`#C6F432`).

## What shipped

- **`src/components/BrandMark.tsx`** is an inline SVG of the mark.
  - Each copy gets its own gradient id from `useId`, so several marks can sit on one page.
  - It is decorative (`aria-hidden`) because the name "PeerSwap" always appears beside it.
- **App sidebar (`AppBrand`) and the focused header (`AppHeader`).** The old ⇄ icon (`Repeat2`) is
  replaced by the mark on a dark `#0B0B0C` tile. The tile stays dark in both themes because the white
  part of the mark would vanish on a light background.
- **Landing.** The mark appears before the `peerswap.` wordmark in the header and the footer.
- **Login and signup (`AuthLayout`).** A new "PeerSwap" brand link with the mark sits above the story
  column. Before this, those pages had no logo.
- **Icons.**
  - `public/favicon.svg` (512, rounded dark tile) and `public/favicon.ico` (32 px, PNG inside an ICO).
  - `apple-touch-icon.png` (180 px), `icon-192.png` and `icon-512.png`.
  - `icon-maskable-512.png`: the mark sits inside the 80 % safe zone.
  - The PNG and ICO files were rendered from the SVG with Playwright Chromium.
  - `site.webmanifest` lists each icon with the right `purpose`. The apple-touch link now points at the
    PNG, because iOS ignores SVG there.

The full lockup in v8 (mark, "PeerSwap", "SKILL EXCHANGE") is not used in the app. The app already
writes the name in text, and English text would break the Uzbek-only UI rule.

## Verification

| Check | Result |
|---|---|
| `npm run typecheck` | pass |
| `npm run lint` | 0 errors, 13 warnings (pre-existing) |
| `npm run test:unit` | 381/381 |
| `npm run build` | exit 0 |
| `verify-profiles.mjs crafted` | pass on rerun |
| Local dev server | landing header and login page show the mark |

The first `crafted` run failed once in `journey-polish`, on an unrelated "practiced" state check. The
same profile passed without the logo change and passed again with it, so the failure is a known flake.
The sidebar screenshot from that run shows the new tile. Evidence is not committed.
