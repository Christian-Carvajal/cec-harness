---
name: web-design-evidence
description: Gather public web design references, audit live brand tokens, and route multi-viewport rendered UI QA via BrowserOS Neo or host browser.
---

# Web design evidence

Choose the relevant evidence route using BrowserOS Neo (`neo-*` recipes in `<skills-root>`), `ui-auto-verifier` (`verify_ui.js` / `verify_viewport.js`), or your host browser. For a reference brief, inspect supplied URLs or public [Awwwards](https://www.awwwards.com/) collections (use `/neo-reference-batch-capture` when available). Inspect composition, type, density, interaction and motion in context. Record only reusable design principles and source links, then create an original design.

For a blank-slate or reference-led visual direction, or when a rendered design feels templated, use [visual-references-and-finish.md](references/visual-references-and-finish.md). Choose a source suited to the brief, then check the finished surface for clarity, evidence and useful detail.

For matching a user's existing brand, start from its project tokens or DESIGN.md. For an authorized live brand audit, inspect computed typography, palette, radii, shadows, spacing and CSS variables (`neo-brand-token-extract` when installed), then map them to semantic roles. [Dembrandt](https://github.com/dembrandt/dembrandt) documents extraction tooling, and [Dembrandt Skills](https://github.com/dembrandt/dembrandt-skills) describes applying tokens across components, states and themes. Verify outputs before treating observations as an authoritative token system.

For a web platform API choice, use the `modern-web-guidance` skill (`npx -y modern-web-guidance@1.0.5`; use `npx.cmd` on Windows PowerShell) or current MDN/web.dev compatibility evidence for the audience. Verify focus, keyboard and fallbacks with `frontend-a11y`. Favor native platform behavior where it fits the actual requirements.

For hands-on website QA, check desktop (`1440x900`) and mobile (`390x844`) renders, overflow, broken images, and interactive controls (`neo-responsive-ui-qa`, `neo-site-health-sweep`, or `neo-flow-smoke-test` when installed; otherwise use your host's browser tool). Use [Chrome DevTools MCP](https://github.com/ChromeDevTools/chrome-devtools-mcp) when connected for performance traces, console or request diagnostics in an isolated Chrome profile. Launch the local development server using its project workflow. Capture reproducible evidence and recheck the affected flow after fixes.
