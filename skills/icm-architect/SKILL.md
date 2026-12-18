---
name: icm-architect
description: Design a repeating process into an ICM folder-based agent workspace, or reorganize a messy folder, repo, or vault. Skip for code symbol queries or pure AGENTS.md docs.
license: MIT
---

# ICM Architect

Build workspaces where folder structure drives orchestration: numbered folders encode sequence, hierarchy scopes context, and plain Markdown files hold state. Based on Interpretable Context Methodology (Van Clief & McDermott, arXiv:2603.16021, MIT) and vendor-neutral across any file-reading agent.

## Host boundaries
- Stay inside the active workspace or requested folder; never silently touch unrelated repos.
- Route source symbol queries to `codebase-memory`, diff contract impact to `blast-radius`, and pure `AGENTS.md` / skill authoring to `writing-for-agents`.
- Present a migration map and get explicit approval before moving or archiving existing files.

## The invariants

Start from these ten defaults. Break one only intentionally, documenting why in the nearest `CONTEXT.md` or `AGENTS.md`:

1. **One folder, one job:** Each folder owns a single step or record type and states its purpose inside itself.
2. **Small, stable entry file:** Root `AGENTS.md` (`<= ~60` lines) routes and holds zero content. Other agent entry filenames get a one-line pointer, never a duplicate copy ([references/core.md](references/core.md)).
3. **Numbering encodes order:** Prefix ordered stages with `01_`, `02_`, etc.
4. **Every working folder has a contract:** A `CONTEXT.md` naming exact inputs, process, outputs, and check ([assets/templates/stage-CONTEXT.md](assets/templates/stage-CONTEXT.md)).
5. **Factory vs. product:** Keep stable references (rules, voice, schemas, templates) separate from per-run artifacts (inputs, drafts, outputs).
6. **Every step ends at a check:** Nothing advances until it passes `## Check` (person, script, or small model). Automated checks write `check.md` beside the output (`pass` or `fail: <why>`); a fail stops the run.
7. **Load only what the step needs:** Each step reads its contract, references, and inputs (`<= ~8,000` tokens), never the full workspace.
8. **Plain text, linkable, queryable:** Markdown + YAML frontmatter. One home per fact; use relative links (wikilinks only in a declared Obsidian vault). First heading names the file and job (`grep -rm1 '^# ' .`).
9. **Status lives on disk:** State is what exists on disk or one status line per file. Rebuild generated indexes (`_index.md`) by script, never by hand.
10. **Instantiate by copying:** Copy new units from `_templates/`; store helper scripts in `_tools/`.

## Choose a mode

- **Build:** Turn a described process, idea, or problem into an ICM workspace.
- **Restructure:** Reorganize an existing messy folder, repo, or vault into ICM structure.

Forms with dedicated pipelines (`System map`, `Knowledge bundle from sources`) note replaced steps in their reference file.

## Three primitives

- **Sequence:** Numbered folders where each step's `output/` feeds the next step's input.
- **Shelf:** A folder of uniform files instantiated from one template.
- **Catalog:** A small routing file storing pointers, not content (`AGENTS.md`, `CONTEXT.md`, generated index).

Nest freely; each level keeps a small catalog that links down and stops. An Umbrella combines one root catalog over multiple pipelines plus a shared root shelf.

## Build mode

1. **Extract structure from dialogue:** Surface the repeating unit, stage boundaries (pauses), checks, stable factory rules vs. per-run artifacts, and final deliverable. See [references/workflow-examples.md](references/workflow-examples.md) for discovery questions.
2. **Pick the form:** Read [references/forms.md](references/forms.md):

| Form | Built from | Reach for it when |
| :--- | :--- | :--- |
| **Pipeline** | Sequence | Same steps repeat to produce a deliverable each run |
| **Record library** | Shelf with per-record status | Unit is an accumulating record (client, person, session) |
| **Knowledge bundle** | Linked shelves (+ optional sequence) | Product is structured knowledge or source-backed ideas |
| **Context map** | Shelves linked by `consumes:` / `produces:` | Subject is an organization's teams, processes, and data |
| **System map** | Noun/verb shelves + impact index | Target tree will be edited by later agents |

3. **Scaffold minimally:** Copy only needed starters from `assets/templates/` and scripts from `scripts/` into `_tools/`. Never create speculative stages or "misc" buckets; if one saved prompt suffices, skip building a workspace.
4. **Write contracts:** Root `AGENTS.md` (plus one-line pointers for other agent filenames), root `CONTEXT.md`, one `CONTEXT.md` per working folder (exact backticked working vs. reference inputs), and `setup/questionnaire.md` if per-user setup is needed.
5. **Validate with the walk test** (below).

## Restructure mode

1. **Inventory first:** Map the tree, last-touched dates, and referrers without moving or deleting anything.
2. **Find the hidden form:** Confirm the repeating unit and entry/exit points; extract the existing form rather than replacing it.
3. **Classify every file:** **Catalog** (routing/indexes; collapse old agent entry files to one-line pointers at step 6), **Contract** (`CONTEXT.md`), **Factory** (`_shared/`), **Product** (`output/` or record folder), or **Dead** (propose `_archive/`, never delete, only after step 4 clears referrers).
4. **Audit referrers:** Check internal links, `../` paths, symlinks, and ask the owner about external consumers (other repos, configs, cron jobs). Hold or update all referrers in the same change.
5. **Propose before moving:** Present the target tree and migration map (old path, new path, role, referrers, case-folded collisions) for explicit approval.
6. **Migrate safely:** Confirm backup/git tracking, check case-folded destination collisions (Windows/macOS), copy, verify parity (file count + hash; unzipped parity for Office docs), then remove originals and write contracts. Details in [references/workflow-examples.md](references/workflow-examples.md).
7. **Validate with the walk test.**

## The walk test

Walk the workspace cold with no prior memory:
- Can you answer *where am I* and *where to go* in root `AGENTS.md` plus at most two reads?
- Does every working `CONTEXT.md` name exact inputs, job, output, and check?
- Is status readable purely from disk and `check.md` verdicts?
- Zero content inside routing files; zero duplicated facts (link instead).
- Does `python -I _tools/links.py` (or manual link check) pass for all internal links and inputs?
- Does one contract plus its inputs stay under ~8,000 tokens, with any broken invariant explained locally?

Run the chosen form's own checks from its reference. Fix failures by moving or splitting files, not by adding prose.

## Guardrails

- **Don't over-structure:** Climb the ladder (`chat` -> `saved prompt/skill` -> `ICM workspace`) only when work truly repeats.
- **Let it harden:** Script deterministic steps and checks that never fail; fold unused stages; split growing contracts; optionally keep stage `examples/`. See [references/workflow-examples.md](references/workflow-examples.md).
- **Know where ICM loses:** Real-time multi-agent coordination, high-concurrency multi-user serving, and automated mid-pipeline branching belong in framework code.

## References

- [references/core.md](references/core.md): Five-layer hierarchy, contract schema, naming, and library rules.
- [references/forms.md](references/forms.md): Detailed skeletons, moves, and failure modes for the five forms.
- [references/workflow-examples.md](references/workflow-examples.md): Discovery prompts, migration parity/collision steps, hardening patterns, and full template/script inventory.
- [references/system-map.md](references/system-map.md): Audit pipeline for System maps.
- [references/bundle-from-sources.md](references/bundle-from-sources.md): Quote-checked Knowledge bundles from sources.
