---
name: blast-radius
description: Trace a code change beyond its diff and prove shared-contract safety assumptions. Use for consequential refactors or merge-safety reviews; skip trivial edits.
---

# Blast radius

Adapted from Tim Harris / Click AI at a9317e03733da7f54b5da0eaa8edcb2697495cf5, itself adapted from Lauren Tan's pstack blast-radius workflow (MIT). See LICENSE. This standalone adaptation uses installed host tools rather than the original sibling skill chain.

Read the requested diff and intent. Identify the main assumptions under which it preserves behavior: a shared caller contract, database shape, API payload, lifecycle order, configuration loader or another boundary. Inspect downstream consumers, including relationships a symbol graph may miss, such as serialization, feature flags and other languages. Use the available graph skill with coverage verification and source fallback, not a negative search alone as proof of absence.

For each material assumption distinguish: asserted; cited in source; traced through the failure path; exercised by a test using real code; reproduced in the running application. Seek the cheapest meaningful behavioral proof. A test demonstrates only its covered cases, never universal safety. Configuration changes should exercise the actual loader; prose-only changes do not need invented application code.

Keep confirmed risks separate from hypotheses and checked/cleared paths. Each real finding names the failure mechanism, affected location, consequence and verification. Use the existing test environment. Do not install dependencies, mutate live data, push, merge or launch paid tests merely to complete a review.

When a diagnostic request would require code edits, propose a minimal regression test or use a disposable, non-mutating probe. Implement fixes only within an authorized change task. For a broad change, recommend an independent review using the host's installed review workflow; follow the host's delegation policy instead of starting an unrequested review chain.

Return the change's behavior, tested assumptions and results, residual risks, and any verification still needed. Say “unverified” for an assumption not tested sufficiently. Review authorization is not authorization to merge.
