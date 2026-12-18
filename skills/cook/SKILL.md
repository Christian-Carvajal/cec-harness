---
name: cook
description: Bounded build-verify-revise loop for multi-round full builds, features, or reference-led visual/3D/game work with checkable criteria. Skip for small edits, fixes, or Q&A.
license: MIT
---

# Cook

Set the scope, acceptance checks, references and budget from the task. Use the existing implementation, design and test skills for their respective phases. For visual references, record the shots or states to match and the traits to carry over into an original design. Preserve existing behavior and the user's constraints.

For a multi-round build, keep a small project-local brief and round log when the work needs to survive a handoff or context reset. Reuse the brief, the last verified output and the latest failed check when resuming.

1. Establish a repeatable verification surface before the first round. Freeze reference shots, viewports, interaction states, data or exact test commands as applicable.
2. Build one slice. Capture evidence and check it against the rubric. Use actual tests or artifact evidence wherever possible. For a substantial visual review, dispatch an independent reviewer when available with the renders and rubric, with no implementation rationale. Keep subjective scores separate from measurements.
3. Fix the largest observed miss, rerun the same checks and record any regression. Make progress updates at meaningful round boundaries. Keep each round focused enough to attribute a result to the change. If two consecutive rounds stall on the same failure, use a **contrastive `Propose–Probe–Compose` step**: test two distinct approaches against the same rubric (preferring blind/shuffled comparison where subjective) and compose the winning behaviors from actual execution evidence rather than guessing in circles.
4. Stop when acceptance checks pass, the task budget is reached, or further work needs a user decision. Preserve the requested deliverable's exact shape (never rename requested headers/fields, add unrequested commentary columns, or leave placeholders instead of computed values). Report any outstanding criteria. Use a preview gate for a final export when the user requested one or the export would materially exceed the agreed budget.

Upstream [Cook](https://github.com/Leonxlnx/cook/tree/b23cac6fd9439dfddcab61b14808e7bf72549b46), adapted for Antigravity. The loop is a workflow within the current task. Duration, tool use and external actions are governed by that task.
