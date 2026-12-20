---
name: task-skill-router
description: Select and sequence installed skills by phase (1 lead + 1-2 specialists max), project handoffs, browser QA, public releases, and on-demand /slash specialists.
---

# Task Skill Router

Match user requests cleanly against the active skill catalog (`<skills-root>`). Keep overhead low: skip router lookups on trivial Tier 1 single-skill tasks.

## 1. Phase-Based Routing Protocol
1. **Honor explicit requests first:** If the user names a `/skill-name` or workflow, load it directly and stay inside their requested scope.
2. **One lead skill per phase:** Pick **1 lead skill** for the active phase and add at most **1-2 specialists** only when they govern a distinct decision or verification gate. Never stack overlapping skills (e.g., never run `frontend-design`, `impeccable`, and `hallmark` simultaneously for the same pass).
3. **Re-evaluate on phase change:** Direction -> Implementation -> Refinement -> Verification each get their own clean lead:
   - *Blank-slate UI direction / new page:* `frontend-design` (or `compact-interface-design` for dense dashboards/tables/editors).
   - *Post-build critique, polish, `DESIGN.md` audit:* `impeccable` (skip for initial blank-slate scaffolding).
   - *Deterministic + live verification:* `ui-auto-verifier` (`verify_ui.js`, `verify_viewport.js`, `hallmark/scripts/sloplint.mjs --render`) + `neo-responsive-ui-qa`.
4. **Route to `/slash` specialists on demand:** Specialist skills with `disable-model-invocation: true` cost 0 Turn-0 tokens and stay 100% available via [references/skill-map.md](references/skill-map.md). Read the specialist's `SKILL.md` whenever the task phase calls for it, or offer manual-only workflows (`/hindsight`, `/grilling`, `/hallmark`) when appropriate.

## 2. Conditional Reference Map (Load Only When Triggered)
- **Full skill map, fast local CLIs & native test gates:** [references/skill-map.md](references/skill-map.md)
- **Global procedures (ICM scaffolding, 3-way learning, Netlify deploy, handoff & frontend floors):** [references/procedures.md](references/procedures.md)
- **BrowserOS Neo 1-call QA/extraction recipes:** [references/browseros-workflows.md](references/browseros-workflows.md)
- **BrowserOS Neo reconnect & tab etiquette:** [references/browser-readiness.md](references/browser-readiness.md)
- **Public website launch & SEO/discoverability:** [references/public-discoverability.md](references/public-discoverability.md)
- **Routing / skill maintenance (`KEEP_BASE` evaluation):** [references/routing-feedback.md](references/routing-feedback.md)
- **Recovery, uncertain writes & failure discipline:** [references/recovery.md](references/recovery.md)
- **Design, motion & browser package source guide:** [references/november-2026-sources.md](references/november-2026-sources.md)

## 3. Fast Execution & PDF Reading
- **Parallelize independent reads/searches/tabs:** Batch read-only checks and use `Promise.all` inside one BrowserOS Neo `run` call.
- **Fast static gate -> native runner:** Run syntax/type checks first (`node --check`, `tsc --noEmit`, `py_compile`, `cargo check`, PowerShell parser), then run the project's native test suite (`vitest`/`jest`/`pytest`/`node --test`). Never write throwaway Python scripts for non-Python file/search work.
- **Long or scanned PDFs (15+ pages):** Run `python3 -B <skill-dir>/scripts/extract_pdf.py <file.pdf> --info` (or `uv run python ...`; then `--search` or `--pages 1-10 --ocr auto --max-chars 40000`). Use native `read_file` for short or visual PDFs (`<= 15` pages).
- **Deliverable shape lock:** Skills govern process; never rename requested headers/fields, add unrequested commentary columns, or leave placeholders instead of computed values.
