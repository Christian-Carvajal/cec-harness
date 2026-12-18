# Tool dispatch checks

## Measure the path that runs

Verify the active host configuration and matchers. Trace a routine call and a
protected call from dispatch through the hook, approval, execution and result.
Record which branches actually launch helpers, read policy files, verify
integrity or append logs. A matcher shows what can trigger the hook. The handler
determines which work happens for each call.

Compare repeated runs of the same operations under comparable host settings.
Separate process startup, policy work, logging, approval wait, tool runtime
and end-to-end latency. Record sample count and median and tail times. Count
tool calls separately from elapsed time and check generated outputs separately
from both. Label historical timings without raw samples as reported observations.

## Verify the controls that remain

Before narrowing or replacing a hook, map each effective block, confirmation,
integrity check and audit event to its enforcement point. Prompt guidance and
skill discovery settings do not enforce shell or filesystem permissions. Check
the actual host decision and tool outcome. An adapter returning a deny response
only establishes what it asked the host to do.

Use disposable fixtures to exercise allowed calls, denied calls, confirmations,
policy changes and hook failures. Preserve approval and denial behavior before
moving checks off the critical path. Cache only when the policy and integrity
state can be invalidated reliably. Keep signing keys outside agent-readable
policy code. Redact credentials and command payloads before showing traces.

## Choose the simplest authoring path

Use direct file edits for ordinary source and text. Batch independent operations
where the tools support it. Use a script when deterministic transformations,
structured formats, repeated outputs or a real verification step justify it.
Measure the workflow by successful completion and tool calls, including checks
of the output that the user will use.
