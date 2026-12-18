# Mobile Platform Fixes & Baseline Floor

Complete reference implementations for the 11 platform-layer fixes in `mobile-native`.

## 1. Hover State Stuck After Tap

```css
@media (hover: hover) and (pointer: fine) {
  .button:hover {
    background: var(--gray-3);
    transform: scale(1.02);
  }
}
```

Both `(hover: hover)` and `(pointer: fine)` are required to exclude touchscreens and coarse styluses. In Tailwind v4 `hover:` compiles to `@media (hover: hover)`; in v3 set `future.hoverOnlyWhenSupported`. Provide touch feedback via `:active`.

## 2. Gray/Blue Flash on Tap

```css
html {
  -webkit-tap-highlight-color: transparent;
}
```

Set once globally, then guarantee every tappable element ships an explicit `:active` press state.

## 3. Layout Has the Wrong Height

```css
/* App shell, drawers, bottom-pinned chrome */
.app { height: 100dvh; }

/* Marketing heroes and first screens (stable during scroll) */
.hero { min-height: 100svh; }
```

Avoid `100vh` (overflows behind URL bar) and `100lvh`. Avoid `100dvh` on marketing heroes where URL bar collapse triggers layout jumps.

## 4. Page Zooms Into Input

iOS Safari auto-zooms inputs with font size `< 16px` and does not zoom back out on blur. Never disable zoom (`user-scalable=no` / `maximum-scale=1`).

```css
@media (pointer: coarse) {
  input, textarea, select { font-size: 16px; }
}
```

Configure mobile keyboard hints on fields: `inputmode="numeric"` / `"decimal"`, `type="email"` / `"tel"`, `autocapitalize="none"`, `autocorrect="off"`, and `enterkeyhint="send"` / `"search"` / `"done"`.

## 5. Tap Feels Laggy

Eliminate the 300ms double-tap delay and respond on press (`:active` / `pointerdown`), not release (`click`):

```css
button, a, [role="button"], .tappable {
  touch-action: manipulation;
}
.button {
  transition: transform 100ms var(--ease-out), background 100ms;
}
.button:active {
  transform: scale(0.97);
  background: var(--gray-4);
}
```

Keep press feedback at `100-160ms` `ease-out`.

## 6. Pull-to-Refresh & Scroll Chaining

```css
html, body { overscroll-behavior: none; }
.sheet-content {
  overflow-y: auto;
  overscroll-behavior: contain;
}
```

Use `none` on root (omit on reading documents where pull-to-refresh is desired) and `contain` on inner scrollables. Never use `touchmove` + `preventDefault()`.

## 7. Content Stops at the Notch / Home Indicator

```html
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
```

```css
.app-header { padding-top: env(safe-area-inset-top, 0px); }
.bottom-bar { padding-bottom: env(safe-area-inset-bottom, 0px); }
.sheet { padding-bottom: calc(1rem + env(safe-area-inset-bottom, 0px)); }
```

Without `viewport-fit=cover`, every `env(safe-area-inset-*)` evaluates to `0px`.

## 8. Long-Press Selects Button Text

```css
button, [role="button"], .tab, .chip, .drag-handle {
  user-select: none;
  -webkit-user-select: none;
  -webkit-touch-callout: none;
}
```

Never put `user-select: none` on `body`; users must remain able to copy real content.

## 9. Carousel & Gesture Axis Conflicts

```css
.carousel { touch-action: pan-y; }             /* Horizontal swipe; browser keeps vertical */
.vertical-sheet-handle { touch-action: pan-x; }/* Vertical drag; browser keeps horizontal */
.drag-surface { touch-action: none; }          /* Element owns all axes */
```

For standard carousels, prefer native CSS `scroll-snap-type: x mandatory` + `scroll-snap-align: start` over JS drag handlers.

## 10. Status Bar Color Mismatch

```html
<meta name="theme-color" media="(prefers-color-scheme: light)" content="#ffffff" />
<meta name="theme-color" media="(prefers-color-scheme: dark)" content="#0a0a0a" />
<meta name="color-scheme" content="light dark" />
```

Match the top header background color, not the brand accent. Update dynamically via JS when using class-based theme toggles; align PWA manifest `theme_color` / `background_color` and `apple-mobile-web-app-status-bar-style`.

## 11. Hardware Verification

Connect a physical phone over USB/LAN (`0.0.0.0`), inspect via Safari Develop (iOS) or `chrome://inspect` (Android), test with the software keyboard open, test in landscape, and test in standalone PWA mode if targeted.

## Mobile-Facing Baseline Floor

```html
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content" />
<meta name="theme-color" media="(prefers-color-scheme: light)" content="#ffffff" />
<meta name="theme-color" media="(prefers-color-scheme: dark)" content="#0a0a0a" />
```

```css
html {
  -webkit-tap-highlight-color: transparent;
  -webkit-text-size-adjust: 100%;
  overscroll-behavior: none;
}
input, textarea, select { font-size: 16px; }
button, a, [role="button"] {
  touch-action: manipulation;
  user-select: none;
  -webkit-user-select: none;
}
@media (hover: hover) and (pointer: fine) {
  /* all :hover rules live here */
}
```
