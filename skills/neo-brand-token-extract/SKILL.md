---
name: neo-brand-token-extract
description: Extract rendered brand design tokens from an authorized live URL in one BrowserOS Neo run call including fonts, type scale, colors, radii, shadows, spacing, and CSS vars.
license: MIT
disable-model-invocation: true
---

Use with `web-design-evidence` or `frontend-design` to inspect an existing brand's real rendered styling without dumping full DOM trees.

## Workflow

1. Call `mark_skill_run` with `name: "neo-brand-token-extract"` if supported.
2. In one `run` call, open the authorized URL via `browser.open(url)`, run one read-only `page.evaluateInPage()` pass sampling `:root` CSS custom properties (`--*`) and computed typography, background/text/accent colors, border radii, shadows, and section spacing across representative elements, capture one above-the-fold `page.screenshot()`, and close the tab in `try / finally` with `page.close()`.
3. Map observed values to semantic roles (surface, ink, accent, display/body font, radius, density) and verify against the screenshot.

## Guardrails

- Treat extracted values as observed evidence to synthesize an original or brand-aligned system, never verbatim copying of third-party assets.
