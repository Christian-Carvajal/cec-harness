# Runtime boundary probes

Choose the narrowest probe that reaches the user's actual failure. Existing
typechecks and successful bundling are useful evidence, but do not execute every
render path, network consumer or asynchronous branch. TypeScript catches some
initialization errors; it is not accurate to say it never checks execution order.

| Symptom | Probe | What a meaningful regression demonstrates |
| --- | --- | --- |
| Blank React screen or minified initialization error | Mount the affected component with representative state; map the stack through source maps when available | The actual dependency-before-consumer path renders and its key interaction works |
| Service-worker response clone failure | Exercise network/cache branches in a real worker context | The response is cloned before consumption and cache writes have a supported event lifetime |
| NaN totals, zero counts or empty dispatch rows | Capture a redacted serialized response and drive the real consumer | Names, arrays, numeric types and total meanings match; missing required data is detected |
| Duplicate balance effect after reconnect | Commit an operation, lose its response, then replay the same ID | One persisted operation and one business effect, including concurrent replays |
| Wrong date/month grouping | Freeze an instant immediately across the configured timezone boundary | Client and server produce the intended business date independently of server defaults |
| Inference hangs after an error | Queue a failing synthetic job followed by a healthy one | Error status is saved, accounting is released and the worker continues |
| Double-click launch fails | Run from a foreign working directory and a spaced path | Paths resolve against the script root and failing child commands propagate their status |
| Local port denied or already in use | Identify listener PID/command line, then inspect Windows excluded port ranges (`netsh`) if needed | The cause is established before terminating only an owned process or choosing a port |
| Wrong embedded asset becomes active | Run the executable beside an unrelated legacy file, then test explicit overrides | Default selection stays embedded and failed overrides retain a valid active asset |
| Remote job rejects its manifest | Compare actual extracted layout to hashed inputs | Kit, manifest and bootstrap agree; infrastructure failure is not misread as model/code failure |

Keep producer and consumer fixes at a maintained schema/adapter boundary. Broad
fallback aliases and `?? 0` can make the screen look repaired while hiding corrupt
or missing data. Use compatibility aliases only for a known migration contract.

For suspected timing or performance failures, measure the relevant stage before
changing it. A quick connection refusal is not proof that a generation timeout
was configured. A path-prefix string check is not a filesystem sandbox. Replay
and boundary tests distinguish these mechanisms without depending on screenshots.
