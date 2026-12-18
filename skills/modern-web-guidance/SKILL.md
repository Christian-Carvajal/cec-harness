---
name: modern-web-guidance
description: Search official Google Chrome web platform guides (HTML, CSS, client JS, dialogs/popovers, forms, a11y, CWV, Baseline) before custom workarounds. Skip backend/infra.
disable-model-invocation: true
license: Apache-2.0
---

# Modern Web Guidance

Search and retrieve standardized modern web best practices from the official Google Chrome guidance corpus (`modern-web-guidance@1.0.5`, Apache-2.0) when implementing or updating web UI, CSS layout/animation, or client-side JS logic before writing ad-hoc workarounds or adding dependencies. Pair with `frontend-design`, `impeccable`, or `web-design-evidence` without letting vanilla HTML examples override the project's visual direction or framework conventions.

Skip for backend-only code (SQL, ORMs, API routes), infra/CI scripts, or trivial copy edits.

## Primary workflow

### Step 1. Search use cases

Run pinned `modern-web-guidance@1.0.5` via `npx` (or `npx.cmd` on Windows, or `pnpx` if `pnpm` is installed) using a **2-5 word action-oriented English query** for a **single web platform capability or UI pattern**:

- Keep queries generic (`<verb> + <UI/platform object>`); omit framework names (`React`, `Vue`, `Tailwind`) and app nouns. Split multi-feature tasks into separate searches.
- Translate domain intent into the implied UI primitive (e.g. `"confirmation modal dialog"` instead of `"confirm destructive action"`, `"date picker input"` instead of `"pick a date"`).

```sh
npx -y modern-web-guidance@1.0.5 search "<query>" --skill-version 2026_12_03-43a3eefc
```

- **Match found:** call `retrieve` directly without running `list`.
- **Weak/empty results:** rephrase `search` once using concrete HTML/CSS/UI nouns (`dialog`, `popover`, `table`, `form`) before falling back to `list --categories` / `list -c <name>`.
- **Topic not covered:** proceed without retrieving unrelated guides.

### Step 2. Retrieve best practices

Fetch matching guide IDs (comma-separated for multiple IDs, including broader discipline guides such as `html`, `css`, `js`, `forms`, `accessibility`, `color`, `performance`, or `security`):

```sh
npx -y modern-web-guidance@1.0.5 retrieve "<id>"
```

If large output (> 9.5 KB) is saved to a temporary file, read it in full with the host's file-reading tool.

### Step 3. Verify & summarize

Cross-check the implementation against retrieved guides:

- Apply relevant modern patterns and required Baseline fallbacks without adding unrequested features.
- Adapt vanilla HTML/CSS/JS patterns cleanly to the project's framework (guard `window`/`HTMLElement` in SSR, use per-instance IDs/`useId()` for `anchor-name`, keep `:root` and `@starting-style` unscoped, and never copy polyfills out of `node_modules`).
- Mention **Modern Web Guidance** in one brief line when retrieved guides shaped the code.

## Optional: Broad legacy modernization

Only when explicitly asked for a broad codebase modernization or legacy-pattern scan (not for feature or single-component tasks):

```sh
npx -y modern-web-guidance@1.0.5 legacy-scan <path> --json
```

1. Scan and verify each finding against its `keepWhen` / `dropWhen` rubric, dropping false positives (fallbacks, vendor code, helpers).
2. Report verified findings noting that `legacy-scan` covers the deterministic subset (~20%) of the corpus.
3. If authorized to modernize, retrieve each finding's guide, apply replacements while preserving required fallbacks, and re-run `legacy-scan` on modified files.

## Browser support & fallbacks

- **Default:** Assume **Baseline Widely available** features are safe without fallbacks. For non-Widely-available features, include the guide's recommended fallback unless the project specifies a custom support target.
- **Custom policies:** Honor explicit project browser targets (e.g., `Baseline 2025`, `Safari 17.4+`, or lightweight feature-detected graceful degradation) when stated.
- **Network & offline:** `npx` requires outbound network access on first fetch; use `npx --offline ...` if offline. Request specific command approval for `modern-web-guidance@1.0.5` rather than bare `npx *`.
