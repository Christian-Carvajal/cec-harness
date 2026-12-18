---
name: frontend-a11y
description: WCAG 2.2 AA accessibility engineering: semantic HTML, ARIA, contrast (4.5:1/3:1), 44x44px touch targets, keyboard, focus return, and combobox/dialog behavior.
license: MIT
---

# Frontend Accessibility (Adapted from ECC)

> **Attribution**: Derived and adapted from [Everything Claude Code (ECC)](https://github.com/affaan-m/ECC) under the MIT License.  
> **Standard**: WCAG 2.2 Level AA Compliance for web and interactive applications.

## Core Accessibility Pillars (POUR)

### 1. Perceivable
- **Text Alternatives**: Provide meaningful `alt` text for images; use `alt=""` for purely decorative elements.
- **Color Contrast**: Enforce minimum contrast ratio of 4.5:1 for normal text, 3:1 for large text (>= 18pt or 14pt bold), and 3:1 for UI components/icons.
- **No Color-Only Information**: Never communicate state (error, success, active) solely through color; pair color with icons, text labels, or underline styling.

### 2. Operable
- **Full Keyboard Navigation**: Every interactive control must be reachable and operable using `Tab`, `Shift+Tab` (reverse Tab), `Enter`, `Space`, `Escape`, and Arrow keys.
- **Visible Focus Rings**: Never remove `:focus` or `:focus-visible` without providing an enhanced custom focus indicator.
- **Dialogs & Overlays**: Set initial focus target, contain modal focus, mark background `inert`, and restore focus to the opener upon dismissal.
- **Compound Widgets & Comboboxes**: Implement expected keyboard models, active-option semantics, `aria-expanded`, and library focus/pointer handling so selecting an option does not immediately reopen the menu.
- **Touch Target Sizing**: Ensure touch targets are at least 44x44 CSS pixels on touch viewports (or 24x24px minimum with surrounding spacing per WCAG 2.2 SC 2.5.8).

### 3. Understandable
- **Form Labels & Error Associations**: Every `<input>`, `<select>`, and `<textarea>` must have an associated `<label>` or `aria-label`. Link error messages via `aria-describedby` and set `aria-invalid="true"` on validation failures.
- **Predictable Behavior**: Context shifts (submitting forms, opening windows) must not occur unexpectedly on focus or input change alone.

### 4. Robust
- **Semantic HTML First**: Always prefer native semantic elements (`<button>`, `<dialog>`, `<nav>`, `<main>`, `<article>`) over `<div role="...">`.
- **Accurate ARIA**: Use ARIA attributes (`aria-expanded`, `aria-haspopup`, `aria-live`, `aria-controls`) only to augment semantics when native HTML is insufficient. Avoid redundant ARIA roles on semantic elements.

## Verification Checklist
- [ ] Keyboard-walk affected flows forward (`Tab`) and backward (`Shift+Tab`), `Escape`, and focus restoration.
- [ ] On failed form submit, focus moves to the first invalid control and errors announce once via `aria-describedby` / `aria-live="polite"`.
- [ ] Motion respects `@media (prefers-reduced-motion: reduce)`.
- [ ] Page zoom up to 200% functions without horizontal clipping or loss of content.
- [ ] State honestly which interactive states and assistive technologies were actually tested.
