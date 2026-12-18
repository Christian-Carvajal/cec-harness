# Component Patterns, Gestures, Performance & Sonner Craft

Deep reference for `emil-design-eng` component interactions, drag physics, GPU performance, accessibility, and library craft principles.

## Component Building Principles

- **Responsive press feedback:** Add `transition: transform 160ms ease-out` and `:active { transform: scale(0.97); }` (range `0.95-0.98`) on pressable controls.
- **Never animate from `scale(0)`:** Start entrances at `scale(0.9)`-`0.95` with `opacity: 0`.
- **Origin-aware popovers:** Anchor popovers to their trigger with `transform-origin: var(--transform-origin)`. Modals stay `transform-origin: center`.
- **Instant subsequent tooltips:** Delay the first tooltip to avoid accidental triggers, then skip delay and transition (`transition-duration: 0ms` via `[data-instant]`) when moving to adjacent tooltips.
- **Interruptible CSS transitions over keyframes:** Rapidly re-triggered UI (toasts, toggles) must use CSS transitions so mid-flight interruptions retarget smoothly instead of snapping back to frame 0.
- **Subtle blur bridges imperfect crossfades:** Apply `filter: blur(2px)` (always `< 20px`; heavy blur hurts Safari) with `opacity` during state swaps so two distinct states blend cleanly.
- **Enter animations with `@starting-style`:**

```css
.toast {
  opacity: 1;
  transform: translateY(0);
  transition: opacity 400ms ease, transform 400ms ease;
  @starting-style {
    opacity: 0;
    transform: translateY(100%);
  }
}
```

Fall back to a `data-mounted` attribute when targeting older browsers.

## Gesture & Drag Interactions

- **Momentum-based dismissal:** Dismiss when `Math.abs(swipeAmount) >= SWIPE_THRESHOLD || velocity > 0.11` (`velocity = Math.abs(dragDistance) / elapsedTime`) so quick flicks register without long drags.
- **Boundary damping & friction:** Apply progressive friction past natural limits instead of hard stops.
- **Pointer capture:** Capture pointer events on drag start so drags continue even if the pointer leaves the element bounds.
- **Multi-touch protection:** Ignore additional touch points while `isDragging` is true so finger switches never cause jumps.

## Performance Rules

- **Animate only `transform` and `opacity`:** Avoid animating `width`, `height`, `padding`, or `margin` (triggers layout + paint).
- **Avoid updating parent CSS variables during drags:** CSS variables inherit and trigger child style recalculation. Write `element.style.transform = ...` directly on the dragged node instead of `setProperty('--swipe-amount', ...)`.
- **Framer Motion hardware acceleration:** Shorthands (`animate={{ x: 100 }}`) run via `requestAnimationFrame` on the main thread and drop frames under load. Use full transform strings (`animate={{ transform: "translateX(100px)" }}`) or off-main-thread CSS animations.
- **WAAPI for programmatic CSS speed:** `element.animate(keyframes, { duration, fill: 'forwards', easing })` gives JS control with hardware-accelerated CSS execution and zero library weight.

## Accessibility

- **`prefers-reduced-motion`:** Keep helpful opacity/color state transitions; remove movement and position transforms (`useReducedMotion()` in React).
- **Gate hover animations on capable pointers:**

```css
@media (hover: hover) and (pointer: fine) {
  .element:hover { transform: scale(1.05); }
}
```

## Sonner Principles (Loved Components)

1. **Zero-friction DX:** Minimal setup (`<Toaster />` + `toast()`), no mandatory hooks/context boilerplate.
2. **Great defaults over endless options:** Ship refined easing, timing, and visual hierarchy out of the box.
3. **Cohesion & identity:** Match motion personality to the product (crisp/fast for dashboards, slightly softer/cohesive for playful components).
4. **Invisible edge-case handling:** Pause timers on hidden tabs, bridge gaps between stacked toasts with pseudo-elements to preserve hover, and tune opacity + height together on list transitions.
5. **Interactive docs:** Live playable examples with copy-ready snippets beat prose explanations.
