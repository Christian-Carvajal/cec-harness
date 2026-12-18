---
name: ui-auto-verifier
description: Deterministic pre-delivery UI verification: JS syntax, DOM ID binding, CSS/asset linkage, headless Edge viewport checks, and Hallmark sloplint gate.
---

# UI Auto-Verifier: Zero-Defect Pre-Delivery Testing Engine

## Purpose & Autonomous Guarantee
Guarantees that no web project or UI code is presented to the user with broken buttons, unhandled exceptions, missing DOM element IDs, or visual layout defects.

The automated verification engine:
1. **Validates JS Syntax**: Compiles all JavaScript files via `node -c` to guarantee zero syntax or import errors.
2. **Validates Asset & CSS Linkage**: Verifies every stylesheet and asset referenced in HTML exists on disk.
3. **Audits Interactive Element Coverage**: Catalogues every button, link, and input to ensure proper handlers and labels.
4. **Verifies Element ID Binding**: Detects if scripts attempt to call `document.getElementById()` on missing DOM nodes (preventing `TypeError: cannot read property of null`).
5. **Verifies Modal Lifecycles**: Checks that all dialogs and modals feature accessible close buttons and backdrop dismissals.

---

## 1. How to Run the Verification Pass

Run the verifier before declaring any UI task complete:
```bash
node ~/.gemini/config/skills/ui-auto-verifier/scripts/verify_ui.js [project_path]
```

### Automated Headless Browser Mobile & Desktop Viewport Audit
Run the real-viewport visual engine (powered by `puppeteer-core` hooked to system Edge/Chrome):
```bash
node ~/.gemini/config/skills/ui-auto-verifier/scripts/verify_viewport.js [url_or_index_path]
```
This tests:
- Mobile Viewport (iPhone 15 Pro: 393x852) with touch emulation.
- Desktop Viewport (1080p: 1920x1080).
- Computed CSS checks: `scrollWidth <= clientWidth` (zero horizontal overflow), modal `maxWidth` constraints (e.g. 620px), and scroll container metrics.
- Generates screenshot previews automatically.

---

### Deterministic Anti-Slop Gate (Hallmark `sloplint.mjs`)
Before delivering any substantial web UI, run the deterministic anti-slop linter:
```bash
node ~/.gemini/config/skills/hallmark/scripts/sloplint.mjs <target_file_or_dir> --render
```
Fix every `FAIL` (and fix or waive every `REFLEX` with a documented reason).

## 2. BrowserOS Neo Visual & Live Console Verification
For live browser rendering and layout validation, prefer the single-call `/neo-responsive-ui-qa` recipe (`1440x900` + `390x844` screenshots, overflow, broken images, interactive refs) or `/neo-site-health-sweep` in BrowserOS Neo:
1. Launch local dev server or preview file.
2. Run BrowserOS Neo single-call QA (`try/finally` closing temp tabs) checking `window.errors`, broken images, and `scrollWidth <= innerWidth`.
3. Inspect captured screenshots directly before user presentation.
