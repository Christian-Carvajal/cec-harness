# cec-harness

A lean, token-disciplined, verification-first coding-agent harness for Antigravity (and compatible `SKILL.md` hosts). It combines a 3-layer progressive skill architecture, strict Turn-0 prompt budgets, deterministic UI and workflow linters, runtime tool-boundary safety hooks, and on-demand MCP profiles.

## Architecture Overview

### 1. Progressive 3-Layer Skill Loading
Instead of dumping dozens of verbose skills into every conversation turn, `cec-harness` splits capabilities into three tiers:
1. **Always-On Core (`AGENTS.template.md`, `<= 4 KB`):** Strictly universal hard invariants (shell quoting safety, non-destructive SQL, storage/secret isolation, Truth-in-Assurance, execution tiers). Procedural guides live in `skills/task-skill-router/references/procedures.md`.
2. **Active Auto-Discoverable Skills (`22` skills, every description `<= 180 chars`):** Core coding, debugging, review, security, memory, and website design-verification loop. Strict non-overlapping boundaries prevent collisions (for example, `frontend-design` owns blank-slate direction/wireframes, while `impeccable` owns post-build critique, polish, and `DESIGN.md` audits).
3. **Zero-Cost `/slash` Specialists (`48` skills with `disable-model-invocation: true`):** Specialized workflows (`hallmark`, `ui-ux-pro-max`, `web-design-guidelines`, `logo-design`, `hindsight`, `cloudflare-security-audit`, `windows-launchers`, `offline-sync-integrity`, 5 `neo-*` macros, IoT, local AI, AST search, and more) cost **0 Turn-0 tokens** while remaining callable via `/skill-name` or routed on demand through `skills/task-skill-router/references/skill-map.md`.

### 2. Website Design & Deterministic Verification Pipeline
Every frontend build runs through four non-overlapping stages:
- **Direction:** `frontend-design` (2nd-gen anti-slop calibration + 2-pass plan/wireframe) or `compact-interface-design` (dense operational dashboards/tables/editors).
- **Evidence & Platform:** `web-design-evidence` (visual reference taxonomy + live brand token routing) and `modern-web-guidance` (Chrome Baseline HTML/CSS/JS lookup; skipped on Tier 1 copy/CSS edits).
- **Craft & Accessibility:** `impeccable` (`DESIGN.md` & refinement), `emil-design-eng` (optical radii, layered shadows, spring physics), `mobile-native` (`100dvh`, sticky hover, safe areas, tap delay), and `frontend-a11y` (WCAG 2.2 AA contrast, `44x44px` touch targets, combobox/dialog focus return).
- **Verification:** `ui-auto-verifier` (`verify_ui.js`, headless browser `verify_viewport.js`, and `hallmark/scripts/sloplint.mjs --render`) paired with `neo-responsive-ui-qa` (1-call desktop `1440x900` + mobile `390x844` BrowserOS Neo QA) and `cook` (bounded build-verify-critique loop with `Propose-Probe-Compose` stall recovery).

### 3. Runtime Safety, Linting & MCP Profiles
- **`scripts/pre_tool_guard.mjs`:** Runtime `PreToolUse` hook blocking PowerShell 5.1 escaped-quote traps, unbounded recursive scans on home/root/`AppData`/`node_modules`, destructive SQL CLI commands, and writes to user-configured read-only directories (`CEC_READONLY_DIRS`).
- **`scripts/workflow_lint.mjs`:** Enforces `AGENTS` size (`<= 4,000 B`), active skill cap (`<= 23`), description length (`<= 180 chars`), local Markdown link & inline script-path integrity, `inventory.json` policy drift detection, and Turn-0 token telemetry.
- **`scripts/mcp_profile.mjs`:** Switches `mcp_config.json` atomically between `minimal`, `core`, `rea`, `rust`, and `all` so heavy MCP servers do not burn Turn-0 tokens on everyday chats.
- **`scripts/leak_scan.mjs`:** Zero-dependency privacy and secret scanner guarding against workstation paths, personal identifiers, private project names, emails, and API key patterns.

---

## Quickstart

### 1. Preview Install (No Files Modified)
```bash
node install.mjs --dry-run
```

### 2. Install Skills (and Optional Helper Scripts)
```bash
# Install all 70 skills (22 active + 48 zero-cost /slash DMI) to ~/.gemini/config/skills
node install.mjs

# Or install only the 22 active core skills
node install.mjs --pack active-only

# Include portable scripts (workflow_lint, mcp_profile, pre_tool_guard, leak_scan)
node install.mjs --with-scripts --target ~/.gemini/config/skills
```
Every overwrite saves a SHA-256-verified backup **outside** `skills/` (`.cec-harness-backups/<timestamp>/`) with an `install_manifest.json` for clean rollback:
```bash
node install.mjs --uninstall "<path-to-install_manifest.json>"
```

### 3. Configure Rules & MCP Profiles
1. Copy `AGENTS.template.md` to `~/.gemini/config/AGENTS.md` and replace `<CONFIG_DIR>` / `<WORKSPACE>`.
2. Copy `mcp_config.example.json` and `mcp_config.profiles.example.json` to `~/.gemini/config/` (dropping `.example`) and fill in your local server paths.
3. Switch MCP profiles anytime:
   ```bash
   node scripts/mcp_profile.mjs core     # minimal | core | rea | rust | all | --status
   ```
4. Validate your setup:
   ```bash
   node scripts/workflow_lint.mjs --sync
   node scripts/workflow_lint.mjs
   node scripts/leak_scan.mjs
   ```
5. Open a fresh chat so your host reloads skill and MCP discovery.

---

## Repository Structure
- `AGENTS.template.md` - Portable global hard-invariants template (`<= 4 KB`)
- `skills/` - `70` curated skills (`22` active auto-discoverable, `48` `/slash` DMI)
- `scripts/` - `workflow_lint.mjs`, `mcp_profile.mjs`, `pre_tool_guard.mjs`, `leak_scan.mjs`
- `install.mjs` - Cross-platform verified installer & uninstaller
- `mcp_config.example.json` & `mcp_config.profiles.example.json` - Sanitized MCP templates
- `ATTRIBUTIONS.md` - Upstream credits and pre-publish third-party license review notes
- `LICENSE` - MIT License for original harness scripts, docs, and templates
