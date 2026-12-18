---
name: neo-reference-batch-capture
description: Open 2 to 5 visual reference URLs in parallel via Promise.all in BrowserOS Neo to capture above-the-fold screenshots and layout or typography summaries in one call.
license: MIT
disable-model-invocation: true
---

Use for reference-led design research (e.g. comparing 2 to 5 public design inspirations or competitor landing pages) without slow sequential browsing.

## Workflow

1. Call `mark_skill_run` with `name: "neo-reference-batch-capture"` if supported.
2. In one `run` call, open 2 to 5 supplied public URLs concurrently via `Promise.all(urls.map(u => browser.open(u)))`. For each page, capture a capped `page.screenshot({ size: { width: 1280 } })` and extract title, primary font, background color, hero headings, and section count via `page.evaluateInPage().value`.
3. Close all temporary tabs in `try / finally` with `Promise.all(pages.map(p => p.close()))`.
4. Synthesize reusable composition, typography, density, and hierarchy principles with source links.

## Guardrails

- Limit to at most 5 fresh URLs per `run` call. Record reusable design principles only and create original work.
