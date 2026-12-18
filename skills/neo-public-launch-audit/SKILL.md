---
name: neo-public-launch-audit
description: Audit public website launch SEO and discoverability in parallel via BrowserOS Neo, checking robots.txt, sitemap, titles, canonicals, JSON-LD, and private noindex.
license: MIT
disable-model-invocation: true
---

Use during an authorized public website launch or release readiness check. Pair with `public-discoverability.md` in `task-skill-router`.

## Workflow

1. Call `mark_skill_run` with `name: "neo-public-launch-audit"` if supported.
2. In one bounded `run` call (up to 5 URLs per chunk), open `/robots.txt`, `/sitemap.xml`, and representative public plus private/admin/preview routes concurrently via `Promise.all(urls.map(u => browser.open(u)))`.
3. Read `robots.txt` and `sitemap.xml` via `page.read()` (checking search vs training crawler policies such as `OAI-SearchBot` vs `GPTBot` separately). Inspect titles, meta descriptions, canonicals, `noindex` tags, headings, OpenGraph tags, and JSON-LD via `page.evaluateInPage().value`. Close all temporary tabs in `try / finally`.
4. Report pass/fail separately for intended public discovery routes versus preserved private, preview, and internal routes.

## Guardrails

- Never weaken existing access controls or `noindex` settings on private, admin, staging, or preview routes.
