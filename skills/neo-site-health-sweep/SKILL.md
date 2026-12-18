---
name: neo-site-health-sweep
description: Sweep a local preview or live site in one BrowserOS Neo run call for broken links, broken images or fonts, missing landmarks, and unlabeled interactive controls.
license: MIT
disable-model-invocation: true
---

Use to catch broken assets, dead internal links, missing semantic landmarks, and unlabeled interactive controls before shipping.

## Workflow

1. Call `mark_skill_run` with `name: "neo-site-health-sweep"` if supported.
2. In one `run` call, open the target URL via `browser.open(url)`, run `page.evaluateInPage()` (reading `.value`) to detect broken images (`complete && naturalWidth === 0`), missing landmarks (`main`, `nav`, `h1`), unlabeled buttons/inputs, and internal links, then spot-check up to 4 priority internal routes in parallel via `Promise.all`.
3. Close all temporary tabs in `try / finally` with `page.close()`.
4. Report findings grouped by severity with exact URLs and selectors.

## Guardrails

- Pair with isolated Chrome DevTools MCP when deep console error logs or network waterfalls are also required.
