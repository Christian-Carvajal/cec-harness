---
name: hindsight
description: Review a completed session and save verified, durable process lessons without redoing the work. Invoke when the user asks for hindsight, lessons learned, or to remember what should change next time.
disable-model-invocation: true
---

# Hindsight

User-triggered only. Adapted from EfficientStreet/hindsight at d43d7282058b41d31110be47612623ab2cc3eeb5; see LICENSE. Review what actually happened, not what a plausible session might have contained.

Identify repeated corrections, wasted attempts and confirmed environmental constraints. Explain the upstream cause and the specific future action that would prevent recurrence. Keep only lessons that would change a future task. Separate demonstrated causes from tentative watch-items; do not turn one observation into a universal rule.

Check each material claim against the available task history, source or tool output. State any missing history. Do not claim to have reviewed inaccessible earlier turns.

Before saving, find the project's existing lessons or handoff convention and read related entries. Update a matching topic rather than duplicating it. If none exists, use `docs/agent-lessons.md` within the current project, clearly labeling date, scope, evidence, uncertainty and the next-time action. Do not modify global instructions or another agent's configuration. Do not store secrets, unrelated personal details or full transcripts.

Persist only what the user requested to remember. A request for analysis alone returns the lessons without writing memory. For cross-project preferences, propose a short entry and ask before changing global memory. Never imply that a file will automatically load next session: use the host's verified retrieval mechanism or provide an explicit handoff link.

Leave project implementation untouched. Do not reopen completed tasks, execute repairs or schedule future runs. Finish with the few lessons saved, their location and any tentative items held back. If there is nothing durable to add, say so.
