# Flagstruct — brand guidelines (formerly Remix Atlas)

**Name:** Flagstruct (flag + construct)
**Preferred handle:** `@Flagstruct`. It was free on 2026-12-22, and a YouTube channel search found no channel with this name. Fallbacks: `@FlagstructShorts`, `@Flagstruct.TV`.
**Why renamed:** "Remix Atlas" collided with several "Atlas Remix" music channels and doesn't say "flags".
**Tagline:** Every flag, rebuilt from something unexpected.
**Promise:** Short, satisfying "guess it before it's finished" builds of world flags, made from playful materials, with one real fact per flag.

## Voice
- Friendly quiz host, not a teacher. Short lines (≤ 10 words when possible).
- Exactly one fact or wink per flag. Facts must be checkable; if unsure, cut it.
- Never mock a country or people. Flags are treated with respect, so no destroying or defacing flags as a gag.
- Narrator: Kokoro TTS voice `af_heart`, speed 1.08. Keep the same voice on every video so it becomes recognisable.

## Colour
| Token | Hex | Use |
|---|---|---|
| ink | `#1D2340` | headlines, board frames, outlines |
| cream | `#FFF4E0` | backgrounds |
| coral | `#FF5A4E` | subtitle pill, "GUESS!" prompt |
| sun | `#FFC233` | timer bar, thumbnail arrows |
| teal | `#1FB5A8` | secondary accent, end-card tease |

## Type
Inter Display (SIL OFL, bundled in `ASSETS/fonts/`). Black for headlines, Bold for supporting text. Headlines in UPPERCASE.

## Layout (Shorts, 1080×1920)
- Title block y 250–460, counter y 540, board centred at y 935 (max 860×640), timer and name label directly below.
- Nothing important below y 1530 (caption/channel area) or in the right 14% between y 1000–1530 (action buttons).
- Background: cream with a faint flag-and-dot pattern (alpha ≈ 18%), with a soft cream glow behind the board.

## Thumbnails (1280×720)
Real flag (left) → sun-yellow curved arrow → built flag (right). Ink pill on top with `MATERIAL FLAGS` in caps. Same grammar every time, so the channel is recognisable in a feed.

## Logo
The mark is a flag that is also an **F**: the pole is the F's stem, the coral and teal brick stripes are its arms, and the last brick is still dropping into place (flag + construct). Wordmark: FLAG in ink + STRUCT in coral, Inter Display Black.

## Assets (`ASSETS/brand/`, regenerate with `python3 -m remix.logo`)
| File | Use |
|---|---|
| `logo_mark.png` (= `avatar.png`) | YouTube profile picture, 800×800, circle-safe |
| `logo_horizontal.png` / `logo_horizontal_dark.png` | Mark + wordmark, for light / dark backgrounds |
| `logo_mark_transparent.png` | Mark only, transparent |
| `watermark.png` | 150×150 video watermark (Studio → Customization → Branding) |
| `banner.jpg` | 2560×1440, logo and tagline inside the 1546×423 all-device safe area |
