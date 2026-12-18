---
name: agent-architecture-audit
description: Diagnose failures in an LLM or agent application's prompts, memory, tool routing, retry loops and output pipeline. Use when an agent app behaves differently from a direct model call or its failing layer is unclear. Not a general code review or an automatic audit of every AI-related task.
disable-model-invocation: true
---

# Agent architecture audit

Adapted from [Affaan Mustafa's ECC skill](https://github.com/affaan-m/ECC/blob/8321021c54d670126ce3b2969d5deb880b4b0c2a/skills/agent-architecture-audit/SKILL.md). ECC declares `oh-my-agent-check` as its earlier origin, associated with [Huang richao's agchk](https://pypi.org/project/agchk/1.2.6/). Retain both the [ECC MIT notice](LICENSE) and [earlier-origin MIT notice](ORIGIN_LICENSE). This adaptation uses the current host's tools; it installs no ECC hooks, MCP servers or autonomous loops.

Start with the user's symptom, a reproducible input, expected behavior and the affected time window. Trace the actual application pipeline rather than assuming it has a standard architecture. For repository structure use the available graph workflow and its coverage checks, with targeted source fallback.

Distinguish prompt assembly, session history, durable memory, summarization, retrieval, tool selection, execution, result interpretation, answer formatting, transport/rendering, repair/retry loops and persistence. Follow one representative failing request across relevant boundaries. Compare intermediate values with the user-visible output, redacting secrets and personal data.

Look for contradictory prompt layers, stale facts reintroduced as current, self-generated claims admitted into memory, tools declared but never called, ignored tool results, silent fallback models, hidden second-pass rewriting, stale caches and rendering corruption. Treat each as a hypothesis until evidence identifies its mechanism. Do not read unrelated memory stores merely because they exist.

For local inference, structured generation or transactional tool workflows, read [references/local-pipeline-checks.md](references/local-pipeline-checks.md) while following the failing request. It covers queue scope, validation/repair boundaries, checkpoint identity, offline claims and serialized consumer contracts. Load only when those mechanisms are involved.

For slow tool calls or changes to a pre-execution hook, read [references/tool-dispatch-checks.md](references/tool-dispatch-checks.md). It covers timing comparisons, permission checks and choosing a direct authoring workflow.

For each finding report the symptom, source location, confirmed mechanism, likely consequence and smallest useful verification or fix. Separate observed failures, plausible hypotheses and cleared paths. A passing schema test does not prove factual accuracy, and a configured hook does not prove host enforcement.

For diagnosis requests, stop at evidence and a fix plan. When implementation is authorized, change the responsible layer and add a regression check; avoid stacking new prompt rules around a code defect. Use existing tests and the host's TDD skill when applicable. Remote model calls, live data changes and paid services retain their normal authorization boundaries.

Finish with the cause or remaining uncertainty, evidence, test coverage and the next smallest action. Do not describe this audit as a security certification or claim untested behavior works.
