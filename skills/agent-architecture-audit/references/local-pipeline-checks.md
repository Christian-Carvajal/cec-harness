# Local pipeline checks

Use these as hypotheses tied to the observed failure, not as a requirement to
redesign every agent application.

| Boundary | Evidence to collect | Useful discriminating check |
| --- | --- | --- |
| Service/model selection | Configured host, installed model identity, actual timeout settings | An unavailable service fails within the configured budget; generated self-description is not version evidence |
| Inference scheduling | Worker/process count, admission control, active jobs, memory pressure | Multiple tabs cannot bypass a process-local queue through other server workers |
| Structured output | Raw output shape, runtime schema, field errors and repair count | Valid JSON with invalid references or domain values is rejected; retries terminate visibly |
| Job lifecycle | Per-job status, exception handling, queue accounting and cancellation | A failing job releases its slot and the next job can complete |
| Checkpoint recovery | Input/model/schema identities and completed stage outputs | Restart resumes only compatible validated stages; partial tokens are not completed work |
| Tool execution | Parsed intent, deterministic guard, transaction outcome | A model suggestion cannot skip review, oversell stock or mutate a locked transaction |
| Serialization/rendering | API payload and actual customer/dispatch consumer fields | Missing keys cause a diagnosable contract failure rather than silent zero totals or empty rows |
| Offline fallback | Selected speech/inference backend and installed assets | Disconnecting internet preserves the promised local flow; unsupported intents fail clearly |

Separate queue wait, service connection, model load, generation, validation and
rendering timings. A regex fallback can be faster without having zero latency;
a speech library can expose both cloud and local backends. Report observed
paths and installed assets rather than declaring whole-system offline support.

Fix the responsible boundary. Repeated prompt prohibitions cannot repair a
database transaction, missing response field or worker that dies on an exception.
Retain the audit's diagnosis-only boundary unless implementation is authorized.
