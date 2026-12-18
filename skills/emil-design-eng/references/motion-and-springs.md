# Motion Curves, Springs, Transforms, Clip-Path & Debugging

Deep reference for `emil-design-eng` animation math, spring physics, CSS transforms, `clip-path` choreography, staggers, and frame-level debugging.

## Easing Curves & Perceived Performance

```css
/* Strong ease-out for UI interactions */
--ease-out: cubic-bezier(0.23, 1, 0.32, 1);

/* Strong ease-in-out for on-screen movement */
--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1);

/* iOS-like drawer curve (from Ionic Framework) */
--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1);
```

- **Never use `ease-in` for UI animations:** It delays initial movement right when the user is watching. `ease-out` at 200ms feels faster than `ease-in` at 200ms.
- **Easing resources:** Pull stronger custom variants from [easing.dev](https://easing.dev/) or [easings.co](https://easings.co/).
- **Perceived speed:** A faster-spinning spinner makes identical load times feel shorter; a 180ms select feels snappier than 400ms; instant subsequent tooltips make an entire toolbar feel faster.

## Spring Animations

Use springs for drag interactions with momentum, "alive" surfaces (like Dynamic Island), interruptible gestures, and decorative mouse tracking. Avoid springs on functional financial/banking charts.

```jsx
import { useSpring } from 'framer-motion';

const springRotation = useSpring(mouseX * 0.1, {
  stiffness: 100,
  damping: 10,
});
```

- **Apple-style config (recommended):** `{ type: "spring", duration: 0.5, bounce: 0.2 }`
- **Traditional physics config:** `{ type: "spring", mass: 1, stiffness: 100, damping: 10 }`
- Keep bounce subtle (`0.1-0.3`); avoid bounce in most everyday UI contexts.
- **Interruptibility:** Springs preserve velocity when interrupted (e.g., pressing Escape mid-expand smoothly reverses from the current position), whereas CSS keyframes restart from zero.

## CSS Transform Mastery

- **`translateY(%)` adapts to content height:** Percentage transforms are relative to the element's own size (`translateY(100%)` for hidden drawers, `translateY(-100%)` for entering toasts). Prefer percentages over hardcoded pixels.
- **`scale()` scales children proportionally:** Font size, icons, and content scale together on press.
- **3D transforms for depth:** Combine `rotateX()` / `rotateY()` with `transform-style: preserve-3d` for orbiting or coin-flip effects without JS.
- **`transform-origin`:** Set to the trigger anchor for popovers (`var(--transform-origin)`); keep `center` for viewport-centered modals.

## `clip-path` for Animation

`clip-path: inset(top right bottom left)` clips from each side and runs hardware-accelerated:

```css
/* Reveal from left to right (e.g., hold-to-delete) */
.overlay {
  clip-path: inset(0 100% 0 0);
  transition: clip-path 200ms ease-out;
}
.button:active .overlay {
  clip-path: inset(0 0 0 0);
  transition: clip-path 2s linear;
}
```

- **Seamless active tabs:** Duplicate the tab list with active styling, clip the duplicate to the active tab bounds, and animate `clip-path` on tab change.
- **Hold-to-delete (asymmetric timing):** Deliberate press (`2s linear`), snappy release (`200ms ease-out`), paired with `scale(0.97)` press feedback.
- **Scroll image reveals:** Start `clip-path: inset(0 0 100% 0)` and transition to `inset(0 0 0 0)` via `IntersectionObserver` or `useInView({ once: true, margin: "-100px" })`.
- **Comparison sliders:** Overlay two images and animate the right inset (`inset(0 50% 0 0)`) from drag position with zero extra DOM wrappers.

## Stagger Animations

Keep stagger delays short (`30-80ms` between items) and never block interaction while playing:

```css
.item {
  opacity: 0;
  transform: translateY(8px);
  animation: fadeIn 300ms ease-out forwards;
}
.item:nth-child(2) { animation-delay: 50ms; }
.item:nth-child(3) { animation-delay: 100ms; }
.item:nth-child(4) { animation-delay: 150ms; }
@keyframes fadeIn {
  to { opacity: 1; transform: translateY(0); }
}
```

## Debugging Animations

- **Slow-motion testing:** Increase duration 2-5x or slow playback in DevTools Animations panel to check color overlap, abrupt easing, `transform-origin`, and multi-property sync.
- **Frame-by-frame inspection:** Step through frames in Chrome DevTools Animations panel and review again the next day with fresh eyes.
- **Real devices:** Test touch drawers and swipe gestures on physical hardware over LAN IP (Safari Web Inspector / Chrome remote debugging), not desktop emulation alone.
