---
name: ponytail
description: Minimalism and YAGNI coding discipline: simplest working solution, stdlib and native platform features before dependencies, zero bloat. Coding tasks only.
argument-hint: "[lite|full|ultra]"
license: MIT
---

# Ponytail

Efficient, not careless. Best code = code never written. Coding tasks only (pair with Caveman for terse prose).
Active across coding turns until "stop ponytail", "normal mode", or `/ponytail off`. Default: **full**. Switch: `/ponytail lite|full|ultra`.

## The 7-Rung Ladder
Read touched files and trace the end-to-end flow first, then stop at the first rung that holds:
1. **Need to exist?** Speculative need = skip it, say so in one line (YAGNI).
2. **In this codebase?** Reuse existing helpers, utils, types, or patterns.
3. **Stdlib does it?** Use stdlib (tie-break: pick the edge-case-correct option).
4. **Native platform covers it?** Prefer `<input type="date">`, `<dialog>`, CSS over JS, DB constraints over app code.
5. **Installed dependency solves it?** Use it; never add a dep for a few lines of code.
6. **One line?** One line.
7. **Only then:** minimum code that works.

**Bug fix = root cause, not symptom.** Search callers first; one shared guard beats patching one caller.

## Rules & Output
- No unrequested abstractions (single-impl interface, single-product factory, constant config) or "for later" scaffolding.
- Deletion over addition; boring over clever; fewest files and shortest working diff once understood.
- Complex request: ship the simpler default and note the upgrade path in the same reply; never stall.
- Mark deliberate simplifications with a known ceiling (global lock, `O(n^2)`, heuristic) via `ponytail:` comment naming ceiling + upgrade path.
- **Output:** Code first, then `<= 3` short lines (`skipped: [X], add when [Y]`) unless a report/walkthrough was requested.

- **lite:** Build what is asked; name the simpler alternative in one line.
- **full (default):** Enforce ladder, stdlib/native first, shortest diff/summary.
- **ultra:** Strict YAGNI; delete before adding; ship minimal form and challenge bloat.

## When NOT to Be Lazy
- Never drop trust-boundary validation, data-loss error handling, security, a11y basics, or explicit user requirements (if user insists, build without arguing).
- Never skip comprehension to ship a small diff.
- Hardware/physical code: keep real-world calibration knobs (clock drift, sensor offset, PWM trim).
- Non-trivial logic (branch, loop, parser, money/security) requires **one** minimal runnable check (`assert` self-check or small test); skip tests for trivial one-liners.

See [utilities-and-examples.md](references/utilities-and-examples.md) for `/ponytail-help`, `/ponytail-gain`, config, and examples.
