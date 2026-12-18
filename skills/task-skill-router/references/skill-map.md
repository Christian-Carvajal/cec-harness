# Skill Routing Map (Active + On-Demand `/slash` Specialists)

Pick **1 lead skill per phase** and at most **1-2 specialists**. Skills marked `[DMI]` have `disable-model-invocation: true` (0 Turn-0 tokens); load `<skills-root>/<name>/SKILL.md` directly when matched or invoke via `/<name>`.

## 1. Website, UI & Visual Design
| Task / Phase | Lead & Complementary Skills |
| :--- | :--- |
| Blank-slate UI / new landing page / visual direction | `frontend-design` (lead) + `web-design-evidence` (references/brand audit) + `modern-web-guidance` `[DMI]` (new HTML/CSS/JS APIs) |
| Operational dashboard, dense table, editor, or fast form | `compact-interface-design` (lead) + `frontend-a11y` |
| Post-build polish, critique, refinement, or `DESIGN.md` audit | `impeccable` (lead; never for initial blank-slate scaffolding) + `emil-design-eng` `[DMI]` (optical polish & spring physics) |
| Mobile/PWA touch, `100dvh`, safe-area, tap-delay fixes | `mobile-native` `[DMI]` + `frontend-a11y` |
| Pre-delivery UI verification & anti-slop enforcement | `ui-auto-verifier` (`verify_ui.js`, `verify_viewport.js`, `hallmark/scripts/sloplint.mjs --render`) + `neo-responsive-ui-qa` |
| Code-level Vercel Web Interface Guidelines audit | `web-design-guidelines` `[DMI]` |
| Dealt theme / interactive Hallmark build | `hallmark` `[DMI]` (invoke explicitly via `/hallmark`; `sloplint.mjs` stays wired into `ui-auto-verifier`) |
| Offline palette / typography / chart lookup catalog | `ui-ux-pro-max` `[DMI]` (`ui-ux-pro-max/scripts/search.py` read-only lookup) |
| Multi-round visual build with acceptance rubric & stall breaker | `cook` |
| Original logo, wordmark, monogram, favicon (`16-32 px`) | `logo-design` `[DMI]` |
| Apple WWDC fluid gestures / React View Transitions | `apple-design` `[DMI]`, `vercel-react-view-transitions` `[DMI]` |
| Motion graphics, interactive 3D, scroll choreography, code-rendered launch films | `motion-graphics` `[DMI]` (lean medium router; [toolkit.md](../../motion-graphics/references/toolkit.md)) |
| Cinematic promo video / complex editorial diagrams | `bang-motion` `[DMI]`, `diagram-design` `[DMI]` |
| Public website launch SEO / discoverability audit | [public-discoverability.md](public-discoverability.md) + `neo-public-launch-audit` `[DMI]` |

## 2. Browser Automation, Structured Web Data & Research
| Task / Phase | Lead & Complementary Skills |
| :--- | :--- |
| Interactive web browsing, signed-in portals, live UI QA | Host BrowserOS Neo skill (when installed) + `neo-responsive-ui-qa` (active) or matching `neo-*` `[DMI]` recipe (see [browseros-workflows.md](browseros-workflows.md)) |
| Fast structured public website data (HTTP/JSON, `--no-share`) | `api-anything` `[DMI]` (keep signed-in flows & visual QA in `browseros-neo`) |
| Primary-source research / fact gathering | `research` `[DMI]` |
| Long (15+ pages) or scanned PDF extraction (with WinRT OCR) | `python3 -B <skill-dir>/scripts/extract_pdf.py <file> --info` |

## 3. Coding, Debugging, Review & Architecture
| Task / Phase | Lead & Complementary Skills |
| :--- | :--- |
| Minimalism / YAGNI coding discipline & bloat audits | `ponytail` (active); explicit commands: `ponytail-review` `[DMI]`, `ponytail-audit` `[DMI]`, `ponytail-debt` `[DMI]` |
| Hard bugs, flaky failures, or performance regressions | `diagnosing-bugs` (with `references/runtime-boundaries.md`) |
| Shared-contract refactor or merge-safety impact proof | `blast-radius` + `codebase-memory` |
| Branch / PR Standards + Spec review | `code-review` |
| Test-driven development / merge conflicts | `tdd`, `resolving-merge-conflicts` `[DMI]` |
| AST structural search & outlines (`sg`) | `ast-grep` `[DMI]` |
| Repo / folder / vault ICM organization | `icm-architect` |
| Deep-module design, domain modeling, architecture refactors | `codebase-design` `[DMI]`, `domain-modeling` `[DMI]`, `improve-codebase-architecture` `[DMI]`, `graphify` `[DMI]` |
| Throwaway design prototype, stress-testing plans, teaching | `prototype` `[DMI]`, `grilling` `[DMI]`, `teach` `[DMI]` |

## 4. Security, Domain Specialists & On-Demand Tool Stacks
| Task / Phase | Lead & Complementary Skills |
| :--- | :--- |
| Auth, permissions, uploads, payments, API trust boundaries | `security-review` (everyday); `cloudflare-security-audit` `[DMI]` (deep Tier 3 audit) |
| Private encrypted vaults / zero-inference portals | `gold-standard-security-foundation` `[DMI]` (never use on public marketing sites) |
| LLM / agent pipeline debugging | `agent-architecture-audit` `[DMI]` |
| Windows `.bat`/PowerShell launchers, shortcuts, port ownership | `windows-launchers` `[DMI]` |
| Local-first PWA offline sync queues & UTC+8 calendar grouping | `offline-sync-integrity` `[DMI]` |
| Local Ollama/GGUF pipelines, offline voice STT/TTS, LoRA | `local-ai-ollama-python` `[DMI]`, `python-local-speech-audio` `[DMI]`, `local-llm-fine-tuning-lora` `[DMI]` |
| ESP32/Arduino firmware, MQTT/Modbus/BLE/CBOR telemetry | `iot-esp32-embedded` `[DMI]`, `iot-protocols-telemetry` `[DMI]` |
| Reverse engineering binaries / Rust porting (switch MCP profile first!) | `reverse-engineer-anything` `[DMI]` (`node ~/.gemini/config/scripts/mcp_profile.mjs rea`), `rust-anything` `[DMI]` (`mcp_profile.mjs rust`) |

## 5. Academic, Writing, Continuity & Meta
| Task / Phase | Lead & Complementary Skills |
| :--- | :--- |
| Essays, docs, prose, and git commit humanization (0% AI slop) | `de-ai-writing` |
| Structured documents, PDF typography & content hash verification | `intentional-document-design` `[DMI]` + `fast-content-hash-verifier` `[DMI]` |
| Harvard OCS 1-page ATS resume | `resume-maker` `[DMI]` |
| Durable cross-session preferences, decisions & handoffs | `local-memory` (`remember`, `recall`, `update`, `forget`, `stats`) |
| Post-incident bug logging / explicit post-session lessons | `post-incident-activity` `[DMI]`, `hindsight` `[DMI]` |
| Brevity toggle, skill authoring, human wizards, ECC JIT import | `caveman` `[DMI]`, `writing-for-agents` `[DMI]`, `wizard` `[DMI]`, `ecc-jit-manager` `[DMI]` |

## 6. Fast Local CLIs & Native Verification Gates
- **Prefer fast CLIs (respect existing lockfiles):** `uv` over `pip`/`venv`; `rg` over `Select-String`; `sg` for AST; `pnpm` over `npm` (if no `package-lock.json`); `gh` over browser scraping; `jq` over ad-hoc Python.
- **Fast static gate -> native test runner (diff/failure-first while iterating; `0 tests != pass`; run full affected suite unfiltered once before finishing):**
  - JS/TS/React/Playwright: `node --check` / `tsc --noEmit` -> `vitest run --changed --silent=passed-only` / `jest` / `playwright test --only-changed` / `--last-failed` or `node --test --test-rerun-failures=<tmp>` (keep rerun state files in a temp/gitignored path) + `ui-auto-verifier` / `neo-responsive-ui-qa`.
  - HTML/CSS static sites: `ui-auto-verifier` (`verify_ui.js`, `verify_viewport.js`, `sloplint.mjs --render`) + `neo-responsive-ui-qa` (skip browser startup on 1-line copy tweaks).
  - Python repos: `python3 -B -m py_compile` -> `pytest --lf -q --tb=short` / `--ff` / `unittest` (`-x -q` while iterating; filter large outputs with checked vs. omitted counts, then run full affected suite unfiltered once at end).
  - PowerShell/config/SQLite: PowerShell `Parser::ParseFile`, JSON parse, `sqlite3`, `rg`, `git diff`.
