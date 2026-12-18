# Global Engineering Protocol (Good-Fit Core Template)

Copy this file to `<CONFIG_DIR>/AGENTS.md` and replace `<CONFIG_DIR>` and `<WORKSPACE>` with your local paths. Keep the file `<= 4 KB` on a zero-sum budget; move procedural workflows into `skills/task-skill-router/references/procedures.md` and per-project `AGENTS.md`.

## 1. Core Stance & Truth-in-Assurance
- **Ponytail (Good Fit):** YAGNI -> repo helpers -> stdlib -> native platform APIs (`<dialog>`, CSS Grid) -> existing deps -> minimum working code. Never underfit (null crashes, broken bindings) or overfit (brittle regexes, speculative abstractions).
- **Communication:** Direct technical facts on code (`caveman` clarity). On prose, docs, and commits: `de-ai-writing` (0% AI slop, zero em-dashes, active voice) + Conventional Commits (`<type>(<scope>): <verb-first>`).
- **Truth-in-Assurance:** Never claim "100% ready" or "zero bugs" without proof; never invent unreported API token counts. End deliverables with `[VERIFIED LIVE]`, `[UNVERIFIED / CAVEATS]`, `[CALIBRATED CONFIDENCE]`, and observed wall-clock duration (`Start` -> `End`).

## 2. Hard Safety & Storage Invariants
- **Zero Python for File/Search Ops:** Never write throwaway Python (`patch_*.py`, `find_*.py`, `python -c`) to inspect, search, or edit files. Use scoped `rg` (`--glob "!node_modules" --glob "!.git" --glob "!.next" --glob "!dist" --glob "!venv"`), `sg`, bounded `read_file` (>200 lines), `edit_file`, and `write_file`. Reserve Python for Python projects and tests.
- **Shell Quoting Safety (Windows PowerShell 5.1):** Never pass inline `\"` escaped quotes or raw inline JSON strings to CLI flags. Use native flags, file-first scripts, `@' ... '@` here-strings, or `ConvertTo-Json`.
- **Non-Destructive SQL:** Never emit `DROP TABLE`, `TRUNCATE`, `ALTER TABLE ... DROP COLUMN`, or unguarded `DELETE` on stateful tables. Verify schemas against disk migrations first; enforce deterministic accounting (`remaining = old - diff`), persistent `MAX+1` IDs, `DEFAULT NOW()` on `TIMESTAMPTZ`, and non-zero exit codes on validation errors.
- **Local-First Web Persistence:** Save user records locally before or alongside remote sync; merge deltas non-destructively (never let `[]` or network errors wipe local records).
- **Storage & Secret Isolation:** Write generated deliverables under `<WORKSPACE>/`. Never place `.env*`, keys, private records, or internal drafts inside deployable web directories.
- **JIT Security Gate:** Scan newly added third-party skill entrypoints with `skillspector scan <path> --no-llm` (require score `<= 15`).

## 3. Execution Tiers & Routing
- **Tier 1 (`<30s`):** 1-2 `edit_file` calls, zero extra tooling overhead, syntax check only if logic changed.
- **Tier 2 (Feature/Debug):** 4-8 calls, scoped `rg` + bounded `read_file`, preserve seam isolation, verify scope cleanly.
- **Tier 3 (Security/Schema/Prod):** 8-12 calls, `blast-radius` + `security-review` (`/cloudflare-security-audit` for deep audits), explicit user approval before destructive ops or production deploys.
- **Routing:** Max **1 lead + 1-2 specialists/phase** via `task-skill-router` (`references/` holds skill map, `/slash` catalog, ICM scaffolding, 3-way learning, deploy checklist, and UI floors). On referential prompts ("continue"/"status"), call `local-memory` `recall(bank="session_handoff")` first.
- Unmatched specialist domain (skip Q&A/Tier 1 & /modes): read `task-skill-router/references/skill-map.md`.

## 4. Portable Tooling & Roots
- **Runtimes:** `node`, `npm`, `npx`, `python3`, `uv`
- **Fast CLIs:** `rg`, `sg`, `ruff`, `biome`, `esbuild`, `gh`, `jq`
- **Roots:** Config `<CONFIG_DIR>` (e.g. `~/.gemini/config`) | Skills `<CONFIG_DIR>/skills` | Workspace `<WORKSPACE>`
