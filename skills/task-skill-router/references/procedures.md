# Global Operational Procedures (Relocated from AGENTS.md)

Procedural workflows kept out of always-on `AGENTS.md` to preserve Turn-0 token budget. Load when relevant.

## 1. Per-Project Isolation & ICM Scaffolding
- For multi-session Tier 2/3 projects, create a compact per-project `AGENTS.md` (`<= 3 KB`) in the project root so stack commands, schemas, and protected assets stay isolated per project.
- Apply `icm-architect` when creating a new multi-stage workspace, repeating workflow, or restructuring an unstructured folder:
  - One folder, one job; sequence with `NN_kebab-name` (`01_...`, `02_...`); separate factory (`_shared/`, `_templates/`, `_tools/`) from product (`output/`, per-run artifacts).
  - Keep root `AGENTS.md` (`<= 3 KB`) as a routing table; place `CONTEXT.md` contracts (`Inputs` / `Process` / `Outputs` / `Check`) in working folders; use one-line pointers (`@AGENTS.md`) instead of duplicate entry files.
  - Never over-scaffold trivial 1-2 file tasks or fixed framework trees. When restructuring an existing workspace, inventory referrers and confirm the migration map before moving files (archive to `_archive/`, never delete).

## 2. Memory, Handoffs & 3-Way Adaptive Learning
- **Turn-1 Fresh-Tab Alignment:** On referential prompts ("continue", "status", "previous"), call `local-memory` `recall(bank="session_handoff")` before scanning files.
- **Auto-Supersession Discipline:** Store concise facts in `local-memory` using canonical `key` values (`rule:*`, `pattern:*`, `path:*`) so updates supersede old records cleanly. Capture user preferences in `preferences` or `learn_future`.
- **3-Way Adaptive Learning Gate:**
  1. *Project-only* (table names, UI selectors, endpoints) -> `project:<slug>` bank + local project `AGENTS.md`.
  2. *Reusable cross-project pattern* (domain fix stripped of project names) -> `patterns` bank (with `key`) or matching domain `SKILL.md`.
  3. *Universal invariant* -> refine/replace an existing line in global `AGENTS.md` (zero-sum budget; never exceed `4 KB`).

## 3. Frontend Engineering Floors & Stack Reference
- Pick component primitives by project stack: headless accessible primitives (`@base-ui/react`, Radix, or StyleX/design-system packages) for React apps; native `<dialog>` + Popover API + CSS tokens for zero-build static sites.
- Universal UI floors: 100% mobile-first `min-width` CSS, `44x44px` touch targets, `env(safe-area-inset-*)`, `100dvh`, WCAG 2.2 AA+ contrast (`>= 4.5:1` text, `>= 3:1` UI), descriptive `alt` text, `min-height: 0` flex scroll containment, and zero auto-focus on touch inputs inside modals.
- Scope `/gold-standard-security-foundation` strictly to **Private Vaults / Auth Portals**; keep safe DOM escaping + edge headers on all public apps.

## 4. Production Deployment Procedure (Tier 3 - Requires Explicit User Approval)
- Require explicit user approval before any production deployment or destructive migration.
- Skip redundant pre-flight listing commands when the target site/project is already linked; verify live headers and rendered UI after deployment.

## 5. On-Demand Plugins & MCP Profiles
- Keep heavy domain plugins disabled in `config.json` until actively needed.
- Keep heavy MCP servers (`rea`, `rust-anything`) in `<CONFIG_DIR>/mcp_config.profiles.json`. Switch cleanly via:
  ```bash
  node <CONFIG_DIR>/scripts/mcp_profile.mjs <minimal|core|rea|rust|all|--status>
  ```
  Then start a fresh chat or reload your host so MCP tool discovery updates.

## 6. GitHub Pre-Push Checkpoint (Applies to All GitHub Projects)
- **Never commit and push immediately** when publishing or updating a GitHub repository.
- Before `git commit` / `git push`:
  1. Run all local verification gates first (unit tests, linters, leak/secret scans, syntax/build checks).
  2. Pause and present a concise **Pre-Push Checkpoint** listing:
     - Exact changed/added/deleted files (`git status -s`) and gate results.
     - Proposed Conventional Commit message.
     - Any judgment calls, assumed defaults (naming, wording, optional polish), or follow-up tweaks the user might want folded into the same commit.
  3. Wait for explicit user approval before committing and pushing so git history stays clean with zero throwaway follow-up commits.
  4. Skip the pause only when the user explicitly pre-approved the exact diff + commit + push in the same turn and zero unconfirmed choices remain.
