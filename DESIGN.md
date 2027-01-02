# Felt · brand handoff (direction D, locked)

This is for Frank to build the Figma variables and wire them across the production UI. Every value below is real: it comes from `/workspace/felt/work-r2/src/styles/felt-theme.css` (theme D), `src/app/App.tsx`, `directions-r2/DIRECTIONS.md`, and the locked mark in `logo/final/`. If a value isn't listed here, it isn't part of the brand, so don't invent it.

Contrast figures are WCAG 2.x ratios. Body text needs at least 4.5:1. UI graphics and large text need at least 3:1.

## 1 · Color tokens

### Core (light UI; D has no dark theme)
| Token | Hex | Intent | Text contrast |
|---|---|---|---|
| `color/ground` | #FFFFFF | Page background | — |
| `color/surface` | #FFFFFF | Cards and sheets (same as ground; separate them with a border, not a fill) | — |
| `color/surface-2` | #F4F3F5 | Quiet fills: inputs, chips, placeholders | — |
| `color/ink` | #17171A | Primary text, headlines, wordmark | 17.89 on ground · 16.17 on surface-2 |
| `color/ink-2` | #45454D | Secondary text and body copy | 9.50 on ground · 8.59 on surface-2 |
| `color/ink-3` | #5E5E68 | Muted text: meta, captions, timestamps | 6.41 on ground · 5.79 on surface-2 |
| `color/border` | #E7E6EA | Hairlines and card outlines (decorative only) | — |
| `color/accent` | #E5175B | Primary button fill, "you smiled" toast, progress, play dots, smile dot | UI 4.56 on ground |
| `color/accent-hover` | #C4124D | Primary button hover and pressed | — |
| `color/on-accent` | #FFFFFF | Label on accent and accent-hover | 4.56 on accent · 5.93 on hover |
| `color/accent-text` | #C4124D | Pink text: "moment.", stat numbers, times, Studio chips. **Fixed from #D4145A**, which only reached 4.4:1 on the tint | 5.93 on ground · 5.06 on accent-tint |
| `color/accent-tint` | #FCE8EF (accent at 10% on white) | Chip and selected backgrounds; this is the darkest tint used, and the 6–8% tints are lighter | carries accent-text |
| `color/smile`, `color/data` | #E5175B (alias of accent) | Smile dot, confidence bar, charts | UI 4.56 on white |

### Blob cast (decorative only)
| Token | Hex | On white | Use |
|---|---|---|---|
| `cast/pink` | #FF4A79 | 3.23 | Photo-blob rims and fills. It's also the only cast color allowed for the mark (as the blob-pink colorway) |
| `cast/peach` | #FFAB77 | 1.85 | Photo-blob rims and fills only |
| `cast/mint` | #3ECFA8 | 1.96 | Photo-blob rims and fills only |
| `cast/coral` | #FF8A5B | 2.32 | Photo-blob rims and fills only |

**Cast rules**
- Cast colors are for the photo blobs and purely decorative shapes only.
- Never use them for text, icons, borders, buttons, focus rings, charts, or state.
- Never use peach, mint, or coral on the mark.
- No cast color on large UI areas: no full-bleed bands and no solid colored cards.
- No yellow, purple, gradients, cream, or terracotta anywhere.

### Overlays and scrims (over video or photos)
| Token | Value | Where |
|---|---|---|
| `overlay/modal-scrim` | ink #17171A at 35% + `backdrop-blur-sm` | Behind the camera modal and dialogs |
| `overlay/video-top` | linear-gradient(to bottom, rgba(0,0,0,.32) 0% → transparent), 160px tall | Watch screen top controls |
| `overlay/video-bottom` | linear-gradient(to top, rgba(0,0,0,.50) 0%, rgba(0,0,0,.18) 45%, transparent 100%), 220px tall | Watch screen bottom controls |
| `overlay/pill` | rgba(255,255,255,.96), blur 8–12px, 1px white border at 6–60% | White pills on video (play, smile and confidence, toast). The toast border is accent at 35% |
| `overlay/text-on-video` | rgba(255,255,255,.92) | Time, @handle, "skip →". Measured 5.2–19:1 across 11 frames |
| `overlay/progress-track` | rgba(255,255,255,.35), 2px tall | Video scrubber track; the fill is accent |
| `overlay/badge` | rgba(0,0,0,.65), radius 5px | Duration badge on thumbnails. White 92% text on it is ≥6.26:1 even over a pure white frame |

Controls fade out (opacity 0.5s ease) 2s after the last pointer move.

## 2 · Typography
| Role | Font | Weight | Size | Notes |
|---|---|---|---|---|
| Closure headline | Gabarito | 700 | clamp(36px, 5.5vw, 56px) | `--fs-closure` |
| Landing / summary headline | Gabarito | 700 | clamp(32px, 5vw, 48px) | `--fs-landing`, `--fs-summary` |
| Menu items | Gabarito | 700 | clamp(28px, 4.5vw, 36px) | `--fs-menu` |
| Wordmark (text setting in UI) | Gabarito | 700 | clamp(28px, 4vw, 34px) | `--fs-wordmark`. Use the logo SVG wherever possible |
| Section / stat display | Gabarito | 700 | 22–30px | Stat numbers in accent-text |
| Lead / closure body | Nunito Sans | 400 | clamp(15px, 2vw, 18px), line-height 1.65 | ink-2 |
| Body / UI | Nunito Sans | 400/500 | 14px (18–20px for emphasis lines) | — |
| Small / meta | Nunito Sans | 400/500/600 | 12–13px | ink-3; tabular-nums for times and counts |
| Micro | Nunito Sans | 400 | 11px | Duration badge only |

**Rules**
- Display tracking is -0.025em (-0.03em on the largest sizes). Body tracking is 0.
- Headings use `text-wrap: balance`.
- Labels and buttons use sentence case ("Start watching", not "START WATCHING").
- No all-caps eyebrows.
- **No monospace anywhere.** Numbers use Nunito Sans tabular figures.
- The only weights are Gabarito 700 and Nunito Sans 400/500/600/700.
- Fonts: Google Fonts (OFL). Gabarito 700 is also at `/workspace/felt/logo/src/gabarito-700.ttf`.

## 3 · Shape and motion
| Token | Value |
|---|---|
| `radius/button` | 999px. Every button is a pill |
| `radius/card` | 12–16px (cards, sheets, modal) |
| `radius/tile` | 8–10px (thumbnails, inputs) |
| `radius/chip` | 6px; 5px for the duration badge |
| `radius/full` | Avatars (round, 1px white 60% border on video), switches, play button |

**Photo blobs (landing only)**
- Each blob is two layers:
  - A cast-colored blob.
  - The photo clipped to the same shape, inset 4.5% horizontally and 6% vertically (91% × 88%), so a colored rim shows around it.
- There are 4 clip shapes, in objectBoundingBox units (`BLOB_PATHS` in App.tsx):
  - 0 `M0.52,0.02 C0.74,0.00 0.95,0.10 0.98,0.36 C1.00,0.58 0.93,0.84 0.72,0.94 C0.52,1.02 0.26,0.99 0.12,0.84 C-0.01,0.70 0.00,0.44 0.06,0.26 C0.13,0.08 0.32,0.04 0.52,0.02 Z`
  - 1 `M0.44,0.03 C0.66,0.00 0.90,0.06 0.97,0.28 C1.03,0.48 0.98,0.74 0.82,0.88 C0.66,1.01 0.38,1.00 0.20,0.90 C0.04,0.80 -0.01,0.56 0.03,0.36 C0.07,0.16 0.24,0.06 0.44,0.03 Z`
  - 2 `M0.50,0.01 C0.76,0.01 0.98,0.16 0.99,0.42 C1.00,0.66 0.90,0.90 0.66,0.97 C0.44,1.03 0.18,0.96 0.07,0.78 C-0.03,0.60 0.01,0.34 0.12,0.18 C0.22,0.04 0.32,0.01 0.50,0.01 Z`
  - 3 `M0.40,0.02 C0.62,0.02 0.86,0.02 0.95,0.22 C1.03,0.40 0.99,0.66 0.90,0.82 C0.80,0.98 0.56,1.00 0.36,0.98 C0.16,0.96 0.02,0.82 0.01,0.60 C0.00,0.38 0.06,0.16 0.20,0.07 C0.26,0.03 0.33,0.02 0.40,0.02 Z`
- **Landing layout:**
  - 1440: 8 blobs, about 360–430px wide. Three run along the top, one sits on each side at mid-height, and three run along the bottom.
  - 390: 4 blobs, about 250–265px wide, one in each corner.
  - The blobs bleed off the edges a little, but never down to a sliver.
  - The center stays clear white: **no center fade and no veil** (`--wall-fade: none`, `--wall-veil: transparent`).
  - Placements, photos and object-position are in DIRECTIONS.md, "Landing density".
- Thumbnails, video frames and avatars stay rectangular or round. Blobs are for decorative photos only.

**Motion**
- Blob drift: each blob moves `translateY(0 → -14px)`, ease-in-out, infinite alternate, with the duration staggered per blob at 20s + 3s × index.
- Under `prefers-reduced-motion: reduce`, the drift is off.
- No other brand motion. The existing closure fade-up and line-grow animations stay as they are.

## 4 · Logo
The mark is a calm, leaning blob (1.15:1, rotated -10°) with a smile carved out of it. Source files are in `/workspace/felt/logo/final/` and copied to `/workspace/felt/handoff/`.

| Asset | Files |
|---|---|
| Symbol, master (32px and up) | `svg/felt-symbol-{black,white,pink,ink,blobpink}.svg` |
| Symbol, small variant (24px and below) | `svg/felt-symbol-small-{…}.svg` |
| Wordmark (Gabarito 700, custom kerning) | `svg/felt-wordmark-{…}.svg` |
| Horizontal lockup | `svg/felt-lockup-horizontal-{primary,black,white,pink,ink,blobpink}.svg` |
| Stacked lockup | `svg/felt-lockup-stacked-{…}.svg` |
| App icon masters | `icons/felt-appicon-primary.svg` (white on #E5175B), `icons/felt-appicon-alternate.svg` (pink on white) |
| iOS | `icons/ios/felt-ios-{1024,180,120,87,80,60,58,40,29,20}.png` and `felt-ios-alt-*`. Full-bleed, no alpha, because iOS applies the mask |
| Android | `icons/android/felt-play-512.png` (+alt), `felt-adaptive-{foreground,background,monochrome}.svg` and `-432.png`. The mark sits inside the 66dp safe zone |
| Favicon | `favicon/favicon.svg`, `favicon.ico` (16/32/48), `favicon-{16,32,48}.png`, `apple-touch-icon.png` (180) |

- **Primary lockup:** pink #E5175B symbol with an ink #17171A word.
- **One-color versions:** black, white, ink, pink, blob pink #FF4A79. White sits on pink, ink or black.
- **Lockup geometry:**
  - Horizontal: the symbol is 0.95 × the word's ascender height, centred on the word's ink mass, with its bottom about 2% below the baseline. The gap is 0.27 × the ascender height.
  - Stacked: the symbol is 1.22 × the ascender height, with a 0.38 × ascender gap.
  - Use the SVGs as they are. Don't rebuild a lockup from parts.
- **Clear space:** 1 wordmark x-height on every side of a lockup; this is built into the artboards. For the symbol alone, keep 25% of its width clear.
- **Minimum sizes:**
  - Symbol: 16px.
  - Horizontal lockup: 16px ascender height.
  - Stacked lockup: 48px tall. Below that, use the horizontal lockup.
  - App icon: 20px.
- **When to use the small variant:** the symbol at 24px or smaller, lockups with an ascender height of 24px or less, app icons at 40px or smaller, and favicons at 16 and 32. It has a thicker smile and a calmer blob.

**Do**
- Use the supplied SVGs.
- Keep the smile cut out so the background shows through.
- Put the mark on clean white, pink, ink or black.

**Don't**
- Add eyes, cheeks or any face detail.
- Recolor it in mint, peach, coral or any unlisted color.
- Stretch, squash, rotate, or "round it off" to a circle.
- Move, center, or deepen the smile.
- Add effects: outlines, shadows, gradients, glows, or 3D.
- Put it on busy photos.
- Set "felt" in another font or re-kern it.

## 5 · Photo direction
- Use bright, warm, natural light.
- Show real people reacting together: laughing, watching, pointing at a phone or TV. Faces should be clearly visible, and nobody should have their back to the camera.
- Never use moody, dark, staged-stock, or empty scenes.
- Photos go inside blobs on the landing. Elsewhere they're plain thumbnails and avatars.
- The current set is 18 Unsplash photos (Unsplash License), p01–p18, in `work-r2/public/photos/`. The credits table is in `directions-r2/DIRECTIONS.md`, under "Photos". Many are by Vitaly Gariev, so add more photographers when the set grows.

## 6 · Open items (not solved by this handoff)
1. **Demo video is the approved C2 clip.** Watch uses `public/demo.mp4` (silent, 5s). Summary and Studio moment thumbnails use the three stills in `public/demo/`, with captions `They lock eyes`, `Both crack up`, and `Laughing by the sea`.
2. **A few single words sit alone on their last line**, in Studio ("creator", "video.") and summary ("smile."). Fixing them means changing copy or line breaks.
3. **The landing headline reads small against the big blobs** at 1440. Its size (clamp 32–48px) is unchanged from round 1. It probably wants to move up the scale, but that's a type and layout call to make with Fred.
4. Blob photos are full pictures clipped to shapes, not cut-out people. Cut-outs would need background removal for each photo.

## 7 · Reference files in this bundle
- `final-board.png`: the locked mark, size ladder, lockups, colorways, and app icon.
- `direction-D.png`: the palette, cast, type specimen, and blob example.
- `screens/`: the latest D captures at 1440 and 390: landing, camera modal, watch while smiling, the "you smiled" toast, summary, closure, menu, and Studio.
