# Alpha Trade — public site design

Scope: home page (`app/page.jsx`) plus the shared header and footer used on Home, About, F.A.Q, Terms and Contact (`components/LandingShell.jsx`, `components/landing/*`). Styles live in `components/landing/landing.css`, scoped under `.ax`.

## Direction
Crypto-exchange landing canon (Bybit / MEXC): white ground, one strong blue, a navy footer, a large display headline beside an animated "AI thinking" orb. Copy and data are binding: every word comes from the existing site.

## Colour
| Token | Value | Use |
|---|---|---|
| `--ax-blue` | `#1640ff` | Primary actions, links, percentages, the full-width band |
| `--ax-blue-600` | `#0f31d6` | Hover |
| `--ax-blue-50` / `-100` | `#f2f5ff` / `#e4eaff` | Hero wash, table hover, tile wall |
| `--ax-ink` | `#0b1736` | Headings and body |
| `--ax-ink-2` / `-3` | `#3a4566` / `#5d6888` | Secondary text |
| `--ax-line` | `#e3e8f5` | Hairlines |
| `--ax-navy` | `#071233` | Footer, dark pill |
| `--ax-red` | `#e82127` | Only inside the orb and the "need." underline |

## Type
- Display: Sora (`--ax-display`), weights 600/700, tracking -0.03 to -0.035em, hero clamp 2.35–4.4rem.
- Text: Manrope (`--ax-text`), 16px base, line-height 1.6.
- Taglines are sentence-case blue leads, not tracked eyebrows.

## Components
- **Header**: sticky white bar, hairline on scroll; Register is the solid blue button; below 1080px a hamburger opens a right-side drawer.
- **Hero**: three crossfading slides (5s autoplay, pauses on hover/focus), thumbnail tabs with a progress bar, orb on the right (on top for mobile).
- **AI orb** (`AiOrb.jsx`): blue core with three bouncing "thinking" dots; rings and red/blue satellites rotate at different speeds; signal lines pulse to nodes; the core bursts red on each slide change.
- **Coin marquee**: greyscale logos scrolling, colour on hover.
- **Plan table**: market-style rows, percentage counts up in blue tabular figures.
- **Blue band**: full-bleed blue with the photo blended in; white and navy action pills.
- **Coin wall**: tiles floating out of phase.
- **Footer**: navy, white wordmark, newsletter field, three link columns.

## Motion rules
Ease `cubic-bezier(0.16, 1, 0.3, 1)`. Content below the fold reveals with fade, rise and blur; above the fold it is never hidden. `prefers-reduced-motion` stops all loops and transitions.

## Radii
Controls 10–12px, cards 14–20px, tile wall 24px.
