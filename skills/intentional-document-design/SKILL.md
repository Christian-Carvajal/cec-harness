---
name: intentional-document-design
description: Chooses typography, layout, and document structure suited to the document's purpose. Uses the host's actual document and PDF tooling, verifying rendered output before asserting visual quality.
disable-model-invocation: true
---

# Intentional Document Design

## Principles
1. **Purpose-Driven Layout**: Match document format and hierarchy to reader context:
   - Technical Specs & ADRs: Clear tables, code blocks, parameter definitions, numbered decisions.
   - User Guides: Scannable headers, action-oriented checklists, visual callouts.
   - Executive Summaries: High-level metric callouts, brief synthesis, minimal visual clutter.
2. **Typography & Measure**:
   - Optimal reading measure: 60-75 characters per line for body copy.
   - Distinct heading hierarchy (H1 -> H2 -> H3) with proportionate vertical rhythm.
   - High contrast between text and background.
3. **Use Actual Tooling & Verify**:
   - Never claim a PDF or document is beautifully rendered without inspecting or compiling the actual artifact.
   - Skill prose does not substitute for real rendering runtimes.
