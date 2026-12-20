# cec-harness

**Author:** Christian Ezekiel Carvajal ([@Christian-Carvajal](https://github.com/Christian-Carvajal))

A lean, token-disciplined, verification-first coding-agent harness for Antigravity, Claude Code, Codex, and compatible `SKILL.md` hosts. It combines a 3-layer progressive skill architecture, strict Turn-0 and Turn-N body budgets, deterministic UI and workflow linters, runtime tool-boundary safety hooks, and on-demand MCP profiles.

## Architecture Overview

### 1. Progressive 3-Layer Skill Loading (Turn-0 & Turn-N Budgets)
Instead of dumping dozens of verbose skills into every conversation turn, `cec-harness` splits capabilities into three tiers with portable `<skill-dir>` / `<skills-root>` paths:
1. **Always-On Core ([AGENTS.template.md](AGENTS.template.md), `<= 4 KB`):** Strictly universal hard invariants (shell quoting safety, non-destructive SQL, storage/secret isolation, Truth-in-Assurance on Tier 2/3 deliverables, execution tiers with a 2-round visual UI loop). Procedural guides live in [procedures.md](skills/task-skill-router/references/procedures.md).
2. **Active Auto-Discoverable Skills (`19` skills, every description `<= 180 chars`, Turn-0 ~`2.2k` tokens):** Core coding, debugging, review, security, memory, and lean website design-verification loop (`7` active UI skills instead of crowded stacks). `impeccable` `v4.13.16` stays under `8 KB` (`< 10 KB` active body threshold).
3. **Zero-Cost `/slash` Specialists (`52` skills with `disable-model-invocation: true`):** Specialized workflows (`emil-design-eng` `<60`-line core + `references/`, `mobile-native` `<60`-line core + `references/`, `modern-web-guidance` `v1.0.5`, `motion-graphics`, `diagram-design` `v2.6.262`, `ui-ux-pro-max` `v2.15.0`, `hallmark`, `web-design-guidelines`, `logo-design`, `hindsight`, `cloudflare-security-audit`, `windows-launchers`, `offline-sync-integrity`, 5 `neo-*` macros, IoT, local AI, AST search, and more) cost **0 Turn-0 tokens** while remaining callable via `/skill-name` or routed on demand through [skill-map.md](skills/task-skill-router/references/skill-map.md).

### 2. Website Design, 2-Round Visual Loop & Verification Pipeline
Substantial visual UI builds are exempt from the Tier 2 `4-8` call cap and run through a disciplined 2-round visual loop:
- **Round 1 (Direction & Evidence):** Single art-direction lead ([frontend-design](skills/frontend-design/SKILL.md) or [compact-interface-design](skills/compact-interface-design/SKILL.md)) + 1-2 references ([web-design-evidence](skills/web-design-evidence/SKILL.md), [november-2026-sources.md](skills/task-skill-router/references/november-2026-sources.md)) -> build. Load `modern-web-guidance` `v1.0.5`, `motion-graphics`, or `ui-ux-pro-max` `v2.15.0` on demand (`[DMI]`).
- **Round 2 (Live Visual Critique & Craft):** Capture desktop (`1440x900`) and mobile (`390x844`) screenshots via [neo-responsive-ui-qa](skills/neo-responsive-ui-qa/SKILL.md), inspect rendered pixels, and run a dedicated aesthetic polish pass with [impeccable](skills/impeccable/SKILL.md) (`v4.13.16`) / [cook](skills/cook/SKILL.md) (optionally loading `emil-design-eng` / `mobile-native` `[DMI]` for micro-motion or touch fixes).
- **Final Deterministic Gate:** Run [ui-auto-verifier](skills/ui-auto-verifier/SKILL.md) (`verify_ui.js`, headless browser `verify_viewport.js`, and `hallmark/scripts/sloplint.mjs --render`) after visual polish.

### 3. Evaluation Discipline, Recovery, Fast Testing & BrowserOS Neo Guardrails
- **Blind `KEEP_BASE` Routing Evals:** [routing-feedback.md](skills/task-skill-router/references/routing-feedback.md), [scripts/eval_routing.mjs](scripts/eval_routing.mjs), and [scripts/routing-cases.json](scripts/routing-cases.json) enforce frozen `dev`/`holdout` sets, bare-model baseline checks, non-double-counted token totals, shorter-wins tie-breaks, and `E0-E3` evidence tiers before promoting skill edits.
- **Recovery & Failure Discipline:** [recovery.md](skills/task-skill-router/references/recovery.md) defines observe-before-retry reconciliation for uncertain writes, stopping after two identical failures without new evidence, and fact expiration on code or environment changes.
- **Fast Diff / Failure-First Native Testing:** [skill-map.md](skills/task-skill-router/references/skill-map.md) and [tdd](skills/tdd/SKILL.md) pair fast static gates (`tsc --noEmit`, `py_compile`, `node --check`) with runner-native targeted flags (`pytest --lf -q`, `vitest run --changed --silent=passed-only`, `playwright test --only-changed` / `--last-failed`, `node --test --test-rerun-failures`) during iteration, followed by one full unfiltered affected-suite pass before completion.
- **BrowserOS Neo Guardrails:** [browseros-workflows.md](skills/task-skill-router/references/browseros-workflows.md) and [neo-responsive-ui-qa](skills/neo-responsive-ui-qa/SKILL.md) enforce the `60s` `run` timeout budget, `try/finally` tab cleanup, and frame-aware completeness checks (`ready.matched`, `snapshot.partial`, `snapshot.frameErrors`, `delta.partial`, `delta.uncomparedFrames`).

### 4. Runtime Safety, Linting, Self-Tests & MCP Profiles
- **[scripts/pre_tool_guard.mjs](scripts/pre_tool_guard.mjs):** Runtime `PreToolUse` hook with quote-aware multi-statement shell parsing blocking PowerShell 5.1 escaped-quote traps, unbounded recursive scans on home/root/`AppData`/`node_modules`, destructive SQL CLI commands (including piped SQL), and writes to `CEC_READONLY_DIRS`.
- **[scripts/workflow_lint.mjs](scripts/workflow_lint.mjs):** Enforces `AGENTS` size (`<= 4,000 B`), active skill cap (`<= 23`), description length (`<= 180 chars`), body-byte budgets (`MAX_ACTIVE_BODY_BYTES` warn `> 10 KB` / fail `> 14 KB`, DMI warn `> 18 KB`), local Markdown & `README.md` relative link integrity, inline script-path checks, `inventory.json` policy drift detection, `--extra-root` cross-root duplicate/policy-conflict checks, and Turn-0 token telemetry.
- **[scripts/harness.test.mjs](scripts/harness.test.mjs):** Native `node --test` suite covering `pre_tool_guard.mjs`, `workflow_lint.mjs` (including `--extra-root`), `eval_routing.mjs`, and `install.mjs` (transactional swaps, drift-checked rollback, DMI policy protection, `--dry-run`, `--pack`, and path-traversal rejection).
- **[.github/workflows/quality.yml](.github/workflows/quality.yml):** Cross-platform GitHub Actions CI matrix (`ubuntu-latest` + `windows-latest`, Node 20 & 22) running self-tests, workflow lint, leak scan, dry-run install, and routing prompt checks on every push and PR.
- **[scripts/mcp_profile.mjs](scripts/mcp_profile.mjs):** Switches `mcp_config.json` atomically between `minimal`, `core`, `rea`, `rust`, and `all` so heavy MCP servers do not burn Turn-0 tokens on everyday chats.
- **[scripts/leak_scan.mjs](scripts/leak_scan.mjs):** Zero-dependency privacy and secret scanner guarding against workstation paths, personal identifiers, private project names, emails, and API key patterns.
- **GitHub Pre-Push Checkpoint ([procedures.md](skills/task-skill-router/references/procedures.md)):** Runs local tests, linters, and leak scans, then pauses with changed files, proposed commit message, and open tweaks for user approval before `git commit`/`git push`.

---

## Prerequisites

| Requirement | Level | Used By |
| :--- | :--- | :--- |
| **Node.js 18+** | Required | `install.mjs`, `workflow_lint.mjs`, `pre_tool_guard.mjs`, `mcp_profile.mjs`, `leak_scan.mjs`, `eval_routing.mjs`, `harness.test.mjs`, static `hallmark/sloplint.mjs` |
| **Global `jsdom` + `puppeteer-core` + Chrome/Edge** | Optional (`npm i -g jsdom puppeteer-core`) | `ui-auto-verifier` (`verify_ui.js`, `verify_viewport.js`) and `hallmark/sloplint.mjs --render` |
| **Python 3** | Optional (stdlib only) | `de-ai-writing/scripts/de_ai.py` (`.md`/`.txt`/text), `ui-ux-pro-max/scripts/search.py`, `icm-architect/scripts/*.py` |
| **`pymupdf` / `python-docx`** | Optional (`pip install`) | `task-skill-router/scripts/extract_pdf.py` (long/scanned PDFs) and `.docx` mode in `de_ai.py` |
| **`skillspector` & fast CLIs (`rg`, `sg`, `uv`, `ruff`, `biome`)** | Optional | Third-party skill security gate (`AGENTS.template.md`, `ecc-jit-manager`) and fast local search/lint |
| **MCP Servers** | Optional | `codebase-memory-mcp`, your local-memory server, and BrowserOS Neo (`127.0.0.1:9011/mcp`) |

All 71 Markdown skills work without any optional packages installed; optional tools only power the specific verification scripts or MCP workflows listed above.

---

## Quickstart

### 1. Preview Install (No Files Modified)
```bash
node install.mjs --dry-run
```

### 2. Install Skills by Pack (and Optional Helper Scripts)
Available `--pack` slices: `core`, `ui`, `security`, `browseros-neo`, `active-only`, and `all` (default).

```bash
# Install all 71 skills (19 active + 52 zero-cost /slash DMI)
node install.mjs --pack all --target ~/.gemini/config/skills

# Or install a focused pack (works with ~/.claude/skills or ~/.codex/skills too)
node install.mjs --pack core --target ~/.codex/skills
node install.mjs --pack ui --target ~/.claude/skills
node install.mjs --pack security --target ~/.gemini/config/skills
node install.mjs --pack browseros-neo --target ~/.gemini/config/skills
node install.mjs --pack active-only --target ~/.gemini/config/skills

# Include portable helper scripts (workflow_lint, mcp_profile, pre_tool_guard, leak_scan)
node install.mjs --pack core --with-scripts --target ~/.gemini/config/skills
```

Every install stages copies into `.cec-harness-backups/<timestamp>/new/`, verifies full tree SHA-256 digests, writes a v2 `install_manifest.json` before swapping folders, blocks relaxing local manual-only (DMI) policies unless `--force-policy` is passed, and preflights live hashes on rollback so post-install edits are never clobbered:
```bash
node install.mjs --uninstall "<path-to-install_manifest.json>" --dry-run
node install.mjs --uninstall "<path-to-install_manifest.json>"
```

### 3. Configure Rules, Safety Hooks & MCP Profiles
1. Copy [AGENTS.template.md](AGENTS.template.md) to `<CONFIG_DIR>/AGENTS.md` and replace `<CONFIG_DIR>` / `<WORKSPACE>`.
2. Copy [hooks.example.json](hooks.example.json) to `<CONFIG_DIR>/hooks.json` (after installing scripts with `--with-scripts`) to activate the runtime `PreToolUse` safety hook (`pre_tool_guard.mjs`). Set `CEC_READONLY_DIRS` in your environment to protect read-only directories.
3. Copy [mcp_config.example.json](mcp_config.example.json) and [mcp_config.profiles.example.json](mcp_config.profiles.example.json) to `<CONFIG_DIR>/` (dropping `.example`). `codebase-memory` invokes `codebase-memory-mcp` from `PATH` (compatible with both global npm installs and standalone native binaries).
4. Switch MCP profiles anytime:
   ```bash
   node scripts/mcp_profile.mjs core     # minimal | core | rea | rust | all | --status
   ```
5. Validate your setup:
   ```bash
   node --test scripts/harness.test.mjs
   node scripts/workflow_lint.mjs --sync
   node scripts/workflow_lint.mjs
   node scripts/leak_scan.mjs
   ```
6. Open a fresh chat so your host reloads skill and MCP discovery.

---

## Repository Structure
- [AGENTS.template.md](AGENTS.template.md) - Portable global hard-invariants template (`<= 4 KB`)
- `skills/` - `71` curated skills (`19` active auto-discoverable, `52` `/slash` DMI; zero hardcoded `~/.gemini/config/skills/` paths)
- `scripts/` - `workflow_lint.mjs`, `mcp_profile.mjs`, `pre_tool_guard.mjs`, `leak_scan.mjs`, `eval_routing.mjs`, `routing-cases.json`, `harness.test.mjs`
- [.github/workflows/quality.yml](.github/workflows/quality.yml) - Ubuntu + Windows CI workflow running tests, lint, leak scan, and install preview
- [install.mjs](install.mjs) - Cross-platform transactional pack installer & drift-checked rollback uninstaller
- [hooks.example.json](hooks.example.json) - Ready-to-copy `PreToolUse` safety hook config for `pre_tool_guard.mjs`
- [mcp_config.example.json](mcp_config.example.json) & [mcp_config.profiles.example.json](mcp_config.profiles.example.json) - Sanitized MCP templates
- [ATTRIBUTIONS.md](ATTRIBUTIONS.md) - Upstream credits and pre-publish third-party license review notes
- [LICENSE](LICENSE) - MIT License (Copyright (c) 2026 Christian Ezekiel Carvajal) for original harness scripts, docs, and templates
