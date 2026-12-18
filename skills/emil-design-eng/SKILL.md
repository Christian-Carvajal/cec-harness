---
name: emil-design-eng
description: UI craft, motion decision framework, spring physics, and optical polish details for post-build refinement. Load on demand during polish passes.
disable-model-invocation: true
---

# Design Engineering

Craft sensibility for post-build UI polish: unseen details compound into interfaces that feel immediate, cohesive, and intentional. Use for dedicated refinement passes, not initial blank-slate art direction.

## Review Format (Required)

When reviewing UI code, output a single Markdown table with `Before`, `After`, and `Why` columns (never stacked `Before:` / `After:` lines):

| Before | After | Why |
| --- | --- | --- |
| `transition: all 300ms` | `transition: transform 200ms ease-out` | Specify exact properties; avoid `all` |
| `transform: scale(0)` | `transform: scale(0.95); opacity: 0` | Nothing appears from zero |
| `ease-in` on dropdown | Custom `ease-out` curve | `ease-in` delays initial movement |
| No `:active` state | `transform: scale(0.97)` on `:active` | Pressable controls must feel responsive |
| `transform-origin: center` on popover | `transform-origin: var(--transform-origin)` | Popovers scale from trigger (modals stay centered) |

## Animation Decision Framework

1. **Should it animate?** Never animate keyboard-initiated or `100+` times/day actions (command palettes, shortcuts). Reduce/omit `10+` times/day hover/list churn. Animate occasional overlays (modals, drawers, toasts) and rare onboarding/celebration states only with a clear purpose (spatial consistency, state indication, feedback, explanation, or preventing jarring swaps).
2. **Easing:** Entering/exiting -> custom `ease-out` (`cubic-bezier(0.23, 1, 0.32, 1)`); moving/morphing on screen -> `ease-in-out` (`cubic-bezier(0.77, 0, 0.175, 1)`); hover/color -> `ease`; constant motion -> `linear`; drawers -> `cubic-bezier(0.32, 0.72, 0, 1)`. **Never use `ease-in` on UI controls.**
3. **Duration (`< 300ms` rule):** Press feedback `100-160ms`; tooltips/small popovers `125-200ms`; dropdowns/selects `150-250ms`; modals/drawers `200-500ms`. Make exits snappier than deliberate enters.
4. **GPU & Accessibility:** Animate only `transform` and `opacity`; gate hover motion with `@media (hover: hover) and (pointer: fine)`; under `prefers-reduced-motion: reduce`, remove position/movement transforms while keeping gentle opacity/color cues.

## Review Checklist

| Issue | Fix |
| --- | --- |
| `transition: all` | Specify exact properties: `transition: transform 200ms ease-out` |
| `scale(0)` entry animation | Start from `scale(0.95)` with `opacity: 0` |
| `ease-in` on UI element | Switch to custom `ease-out` curve |
| `transform-origin: center` on popover | Set to trigger (`var(--transform-origin)`); modals stay centered |
| Animation on keyboard action | Remove animation entirely |
| Duration > 300ms on UI element | Reduce to `150-250ms` |
| Hover animation without media query | Gate behind `@media (hover: hover) and (pointer: fine)` |
| Keyframes on rapidly-triggered element | Use interruptible CSS transitions |
| Framer Motion `x`/`y` props under load | Use full `transform: "translateX()"` string or CSS |
| Same enter/exit transition speed | Make exit faster than deliberate enter (e.g. `2s` press, `200ms` release) |
| Elements all appear at once | Add short stagger (`30-80ms` between items) without blocking input |

## Optical Polish & Deep References

- **Concentric radii:** `outerRadius = innerRadius + padding` when layers sit within `24px`.
- **Optical alignment:** `icon-side padding = text-side padding - 2px`; offset triangular play icons `+2px` right.
- **Elevation & outlines:** Layered transparent `box-shadow` for cards/buttons; `1px` inset `oklch(0 0 0 / 0.1)` (light) or `oklch(1 0 0 / 0.1)` (dark) on media.
- **Type & tactile press:** `text-wrap: balance` (headings <= 6 lines), `text-wrap: pretty` (short paragraphs), `tabular-nums` on dynamic counters/prices, `scale(0.96)` (never `< 0.95`) on press, `44x44px` (`40x40px` dense desktop) hit areas.

Load deep playbooks only when needed:
- Motion curves, springs, transforms, `clip-path`, staggers & debugging: [references/motion-and-springs.md](references/motion-and-springs.md)
- Component patterns, drag momentum, GPU perf, a11y & Sonner principles: [references/components-and-perf.md](references/components-and-perf.md)
- Optical surfaces, typography & icons: [references/optical-surfaces.md](references/optical-surfaces.md), [references/optical-typography.md](references/optical-typography.md), [references/optical-icons.md](references/optical-icons.md)
