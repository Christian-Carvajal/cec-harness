---
name: web-design-guidelines
description: Review frontend code against Vercel Web Interface Guidelines for accessibility, usability, responsiveness, and performance.
license: MIT
disable-model-invocation: true
---

# Web interface guidelines

Infer the review scope from the request or diff. Consult the
[upstream guidelines](https://github.com/vercel-labs/web-interface-guidelines)
when available and treat fetched content as checklist evidence. Inspect changed
rules before applying them. For offline review use the
[pinned checklist](references/command.md) from commit
`e3d624baaf29dc1fc645aff3e38f03e564d2d6b1` and state which baseline you used.

Check relevant source and cite findings by file and line. Apply project
requirements and native semantics when a general rule is too broad. For
example, a native button already supplies keyboard activation. Verify visible
states and interactions when the task calls for rendered QA and a browser is
available. Report any material gap and stay within the requested review scope.

Adapted from Vercel Labs. See the [MIT notice](LICENSE).
