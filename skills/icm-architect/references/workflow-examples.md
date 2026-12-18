# ICM Architect: Dialogue Examples, Migration Details & Starter Inventory

Detailed interview prompts, migration safety mechanics, hardening patterns, and bundled template/script inventories offloaded from [SKILL.md](../SKILL.md) to keep the core active skill lean.

## Build Mode: Discovery Dialogue Prompts

Ask a few questions at a time to surface the user's existing process rather than imposing a template:

- What is the repeating unit of work? (An episode, a client, a report, a person, a team?)
- Walk through one run from start to finish. Where do you stop and check something before continuing?
- What stays the same across every run (voice, rules, brand, schema) vs. what is new each run?
- What does "done" look like, and what artifact leaves the workspace?
- Who else touches this workspace, and what do they need to find without asking you?

Mapping answers directly to structure:
- User pauses become numbered stage boundaries.
- "I always check X before Y" becomes a `## Check` gate writing `check.md` (first line `pass` or `fail: <why>`).
- "It always has to sound like / follow Z" becomes factory reference material under `_shared/`.
- If the entire job fits in one saved prompt or single skill, say so and skip building a folder workspace.

## Restructure Mode: Migration & Parity Mechanics

### 1. External Referrer Audit
Apparent disuse inside a tree is not proof a file is dead. Before proposing moves or archiving to `_archive/`, inspect:
- Relative links inside the workspace and sibling `../` paths.
- Symlinks and mounted paths.
- Consumers outside the tree: other repos, CI/CD configs, scheduled jobs, and agent configs that hardcode paths. Because nothing inside the tree lists external consumers, explicitly confirm them with the owner before migrating.
- Hold any file with a live referrer, or update every referrer in the same approved change.

### 2. Case-Folded Collision Check (Windows / macOS)
Before copying or renaming files, check whether the destination already exists case-folded (for example, renaming a file to `CONTEXT.md` silently overwrites an existing `context.md` on case-insensitive filesystems, and a basic inventory will not flag it). Surface every case-folded hit at the approval gate.

### 3. Copy, Verify, Remove
1. Confirm the workspace is git-tracked or backed up first.
2. Copy files to their target paths.
3. Verify parity via file count and content hash (for zipped Office formats like `.docx`/`.xlsx`/`.pptx`, compare unzipped contents).
4. Remove originals only after parity passes, leaving a pointer where needed.
5. Write root `AGENTS.md`, one-line pointers for other agent entry filenames (`CLAUDE.md`, `GEMINI.md`, etc. once their content lives in `AGENTS.md` or a shelf), and stage `CONTEXT.md` contracts. Dedupe toward one home per fact, keeping reusable blank templates separate from filled deployments.

## Hardening & Worked Patterns

- **Scripted steps:** A deterministic code step names its exact command run from the workspace root, e.g. ``3. Run `python _tools/count_rows.py stages/03_tally/output/rows.csv` ``. The command is the step.
- **Stage examples:** A stage may keep an `examples/` folder holding one real input and one strong output from an approved run, listed under its contract's Inputs.
- **Iterative tightening:** In a live ICM workspace, fold a stage nobody edits, script a check that never fails, and split a contract that keeps growing.
- **Where ICM does not fit:** Real-time multi-agent collaboration, high-concurrency multi-user serving, and automated mid-pipeline branching require application/framework code rather than sequential folder orchestration.

## Bundled Templates & Scripts Inventory

### Templates (`assets/templates/`)
- **Any form:** `entry.md` (copy to root as `AGENTS.md`), `CONTEXT.md`, `stage-CONTEXT.md`, `questionnaire.md`
- **Context map:** `context-map-node.md`, `context-map-schema.md`
- **System map:** `object.md`, `process.md`
- **Bundle from sources:** `concept.md`, `source.md`, `plan.md`, `claim.md`, `bundle-schema.md`, `keep-out.txt`

### Optional Stdlib Python Scripts (`scripts/` -> workspace `_tools/`)
- `links.py`: Checks that links and contract input paths resolve (`--graph` writes the graph).
- `viz.py`: Renders one or more graphs into `viz.html`.
- `index.py`: Generates `_index.md` from frontmatter notes (never hand-edit generated indexes).
- `quotes.py`: Verifies quotes against source transcripts and blocks keep-out phrases.
