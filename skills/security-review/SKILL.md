---
name: security-review
description: Review application security for auth, authorization, uploads, payments, API trust boundaries, and sensitive data. Skip routine non-security edits.
license: MIT
---

# Application security review

Use the relevant checks below against the actual request, framework and deployment. Establish the trust boundary and assets before searching for vulnerabilities. Trace attacker-controlled input through validation, authorization and sensitive sinks. Cite exact source locations and distinguish demonstrated behavior from assumptions.

For review requests, inspect and report; implement fixes only when requested. Use existing project tooling. This skill does not authorize production probes, cloud changes, dependency updates, credential rotation, commits or deployments. Avoid printing live secret values or uploading source to another service. Test with synthetic data in an authorized local or test environment.

## Checks

- **Secrets:** separate secrets from source and generated artifacts; use the project's secret mechanism. Check configuration references, logging and ignore rules without reading private credential stores. Redact findings and recommend rotation when exposure is established.
- **Input and uploads:** validate types, bounds and structure server-side at trust boundaries. Restrict resource consumption, filenames and storage destinations. Client-provided MIME types and extensions are hints, not proof of content. Keep uploaded active content outside trusted executable paths.
- **Injection:** use driver-bound SQL parameters. Trace dynamic identifiers, shell arguments, template content and path construction separately; an ORM is not a universal sanitizer. Prefer native APIs over shell interpolation.
- **Authentication and authorization:** obtain requester identity from a verified server-side session or token. Check operation, object and tenant permissions, not just whether the requester is logged in. Test absent, expired and insufficient credentials plus cross-user/cross-tenant access.
- **Sessions and CSRF:** use the framework's supported session and CSRF controls. For cookie sessions, evaluate HttpOnly, Secure, SameSite, lifetime and rotation against the actual cross-site flow. SameSite=Strict is not a universal requirement, and CORS is not authorization.
- **Browser output:** preserve context-sensitive escaping; sanitize intentionally supported rich HTML with a maintained, correctly configured sanitizer. Review unsafe DOM sinks and URL schemes. Match CSP to actual resources without casually enabling unsafe script execution.
- **Abuse and expensive operations:** bound input sizes, pagination, retries, concurrency and request rates. Consider identity as well as IP, trusted proxy configuration, distributed deployments and payment/webhook replay or duplicate processing.
- **Sensitive data:** minimize collection, response fields and retention. Keep secrets, unnecessary personal data and stack traces out of client responses and logs; server logs need redaction too. Verify ownership checks on exports and downloads.
- **Network trust:** validate user-controlled destinations and redirects where SSRF is possible. Restrict unneeded internal/metadata access and enforce timeouts. Validate webhook authenticity and replay controls.
- **Dependencies:** use lockfile-pinned project tools and review relevant vulnerability evidence. Report exploitability and uncertainty, not just scanner counts. A review does not run automatic audit-fix/update commands.

## Verification and result

Use the project's supported test interfaces and synthetic inputs to verify that authorization, validation and resource bounds hold. Follow current first-party framework guidance for stack-specific controls.

Report actionable findings by severity with file/line, reachability, impact and a proportionate fix. State tested scope, tests actually run and remaining uncertainty. No findings is not a security certification. When combined with `code-review`, keep security findings distinct from Standards/Spec findings rather than repeating both checklists.

Adapted from [ECC security-review](https://github.com/affaan-m/ECC/tree/e482e579415fde18357cafce70f177ae19fd7f03/skills/security-review), MIT Copyright (c) 2026 Affaan Mustafa. The adaptation omits cloud mutation instructions, hidden maintenance comments, Solana examples and incomplete framework snippets; no ECC scripts, hooks or runtimes are included.
