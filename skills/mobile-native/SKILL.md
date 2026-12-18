---
name: mobile-native
description: Make web apps feel native on phones: fix sticky hover, tap delay, 100dvh, safe areas, input zoom, overscroll, and touch interactions.
disable-model-invocation: true
---

# Feeling Native On Mobile

Fix the platform layer (viewport, touch, scroll, safe areas, browser chrome) that separates an installed-feeling app from a mobile webpage. For motion choreography use `emil-design-eng`.

## Operating Posture & Hard Rules

A desktop browser in device emulation is not a phone. Most mobile "jank" is a 300ms tap delay, gray tap flash, or sticky `:hover`, not animation math. Avoid JS hooks (like `useIsTouchDevice()`) when CSS media queries or meta tags solve it directly.

1. **Every fix ships with its reason:** Apply rules only where their rationale holds (`user-select: none` belongs on controls, never on `body`).
2. **Media queries over device sniffing:** Gate by capability (`(hover: hover)`, `(pointer: fine)`, `env()`, `dvh`), never user-agent or viewport width.
3. **Touch and mouse coexist:** Design for hybrid devices (iPad + trackpad, touchscreen laptops) using capability queries.
4. **Never disable zoom:** `user-scalable=no` and `maximum-scale=1` are accessibility failures; fix input `font-size: 16px` instead.
5. **Hardware is the source of truth:** Emulation misses sticky hover, tap delay, rubber-banding, safe areas, and software keyboards. Always state what was verified in code vs. what still needs real phone hardware.

## Symptom Table

Match the symptom and load exact code + baseline floor from [references/platform-fixes.md](references/platform-fixes.md):

| Problem | Solution |
| --- | --- |
| Hover state stuck after tap | Wrap in `@media (hover: hover) and (pointer: fine)` |
| Gray/blue flash on tap | `html { -webkit-tap-highlight-color: transparent; }` + explicit `:active` |
| Layout has wrong height | `100dvh` (app shell/drawers) or `100svh` (heroes) |
| Page zooms into input | `font-size: 16px` minimum on `input, textarea, select` + `inputmode` / `enterkeyhint` |
| Tap feels laggy | `:active` / `pointerdown` feedback (`100-160ms` `ease-out`) + `touch-action: manipulation` |
| Pull-to-refresh hijacks scroll | `overscroll-behavior: none` on `html, body`; `contain` on inner scrollables |
| Content stops at the notch | `viewport-fit=cover` + `env(safe-area-inset-*, 0px)` |
| Long-press selects button text | `user-select: none`, `-webkit-user-select: none`, `-webkit-touch-callout: none` on controls |
| Carousel scrolls vertically | `touch-action: pan-y` (horizontal) / `pan-x` (vertical) / `scroll-snap-type` |
| Status bar color doesn't match | Separate `<meta name="theme-color">` per `prefers-color-scheme` matching header bg |
| Right in Chrome, wrong on phone | Test on real hardware via LAN IP (`0.0.0.0`), Safari Develop / `chrome://inspect` |

## Never Ship

| Never | Instead |
| --- | --- |
| `user-scalable=no` or `maximum-scale=1` | `16px` inputs (fix the cause) |
| Ungated `:hover` | `@media (hover: hover) and (pointer: fine)` |
| `100vh` for an app shell or bottom-pinned UI | `100dvh` |
| `100dvh` on a marketing hero | `100svh` (no layout shift on scroll) |
| Press feedback on `click` only | `:active` / `pointerdown` |
| `touchmove` + `preventDefault()` for overscroll | `overscroll-behavior` |
| `user-select: none` on `body` | Controls only |
| `touch-action: none` on scrollable content | `pan-x` / `pan-y` |
| `env(safe-area-inset-*)` without `viewport-fit=cover` | Add `viewport-fit=cover` or insets evaluate to `0` |
| One `theme-color` for both schemes | One per `prefers-color-scheme` |
| User-agent sniffing for touch | `(hover)` / `(pointer)` media queries |
| Declaring it fixed from device emulation | Real hardware verification |

## Output & Tone

Be brief and direct. Apply the fixes, then report in a few lines: **what was wrong** (symptom + 1-line why), **what changed** (file + declaration), and **what needs a phone** (code-verified vs. hardware-needed).
