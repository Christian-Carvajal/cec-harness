---
name: neo-responsive-ui-qa
description: Run desktop (1440x900) and mobile (390x844) BrowserOS Neo UI QA with screenshots, overflow, image, and control checks. Skip for static code review or non-UI tasks.
license: MIT
---

Use to verify layout, responsive breakpoints, assets, and interactive controls on a local preview or live web app in one pass.

## Workflow

1. Call `mark_skill_run` with `name: "neo-responsive-ui-qa"` if supported.
2. In one `run` call, open the target URL via `browser.open(url)`. Check desktop (`1440x900`, `mobile: false`) and mobile (`390x844`, `deviceScaleFactor: 2`, `mobile: true`) using `page.cdp("Emulation.setDeviceMetricsOverride", ...)` + `page.screenshot()` + `page.evaluateInPage()` (inspecting `.value` for `scrollWidth > innerWidth`, broken images with `naturalWidth === 0`, clipped/zero-size controls, and missing labels), plus `page.snapshot({ mode: "interactive", depth: 5 })`.
3. Always reset viewport via `Emulation.clearDeviceMetricsOverride` and close the temporary tab in `try / finally` with `page.close()`.
4. Inspect both captured screenshots before reporting pass/fail findings per viewport.

## Guardrails

- Verify visible rendering from screenshots rather than relying solely on DOM metrics.
- Leave user-owned tabs untouched.
- Stay within BrowserOS Neo's `60s` `run` timeout budget and verify frame completeness (`ready.matched`, `snapshot.partial`, `snapshot.frameErrors`, `delta.partial`, `delta.uncomparedFrames`; see [browseros-workflows.md](../task-skill-router/references/browseros-workflows.md)).
