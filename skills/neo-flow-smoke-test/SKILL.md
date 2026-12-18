---
name: neo-flow-smoke-test
description: Run a multi-step interactive form or UI flow smoke test in one BrowserOS Neo run call using interactive snapshot refs, fill or click, waitForText, and settled diff.
license: MIT
disable-model-invocation: true
---

Use to verify a multi-step interactive flow (onboarding, login, form validation, CRUD workflow) inside one BrowserOS Neo `run` call.

## Workflow

1. Call `mark_skill_run` with `name: "neo-flow-smoke-test"` if supported.
2. In one `run` call, open the target URL via `browser.open(url)`, gather interactive handles with `page.snapshot({ mode: "interactive", depth: 5 })`, drive steps sequentially via `page.fill` / `page.click` / `page.selectOption`, wait on real state via `page.waitForText` or `page.waitForSelector` (never fixed pauses), and verify transitions via `page.diff()`.
3. Handle any `dialogOpen` return immediately with `page.dialogAccept()` or `page.dialogDismiss()`. Close the temporary tab in `try / finally` unless the user wants to inspect it live.
4. Report each step's pass/fail status, observed diff, and any validation or error text.

## Guardrails

- Refresh snapshot refs after navigation or major DOM changes.
- Never submit real payments, purchases, or irreversible external writes without explicit user approval.
