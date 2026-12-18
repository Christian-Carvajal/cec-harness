---
name: compact-interface-design
description: Design or refine dense operational dashboards, tables, editors, and fast forms without inflating typography on wide screens or hiding primary work on mobile.
---

# Compact interface design

Start with the surface's primary task and its most useful adjacent information.
Read existing product/design notes and inspect a representative screen before
changing tokens or layout. Preserve the incumbent identity for a refinement;
follow the user's direction for a redesign.

## Spend space on work

When a user asks to use a wide screen, improve grouping, alignment, visible rows
and contextual information before enlarging all type and controls. A primary
entry/editor column with a narrower snapshot/history column is one useful
layout; choose its proportions from the content and available viewport.

Use a deliberate scale for labels, body text, metrics and headings. Choose fonts
for the surface's task and character. Current brand tokens, legibility and
available font licensing determine the actual choice.

Keep frequent actions near the data they affect. Move rare configuration into
secondary surfaces when that reduces interference with the main workflow.
Preserve visible loading, pending-sync, empty, validation and failure states.

## Density must survive interaction

Maintain readable text, keyboard focus, labels, contrast (`>= 4.5:1` text, `>= 3:1` UI/icons), and usable touch targets while reducing decorative padding. Use `font-variant-numeric: tabular-nums` for metric columns, `min-height: 0` on scrollable flex/grid panes, and `100dvh` with `env(safe-area-inset-*)` on mobile shells. Pair semantic colors with text or icons, and never join metadata strings with middle dots (`·`); use clean spacing, commas, or separate elements instead.
Ensure tables and charts remain usable with realistic long labels and large
values. Never expose private account details merely to populate a demo.

On mobile, prioritize the same main task in a sensible reading order. Under `@media (pointer: coarse), (max-width: 767px)`, enforce `font-size: 16px` on inputs/selects and `>= 44x44px` on all controls (including segmented toggles). Wrap `:hover` styles in `@media (hover: hover) and (pointer: fine)`, set `-webkit-tap-highlight-color: transparent`, and never auto-focus modal inputs on `(pointer: coarse)`. Bottom
navigation is appropriate for a small stable set of destinations; account for
safe areas, the on-screen keyboard and overlays. Compact drawers and `<dialog>` modals must preserve clear action labels and restore trigger focus inside the native `close` event so `Escape` dismissal restores focus too.

## Review the actual surface

Inspect desktop and mobile together using the host's available browser tools.
Exercise entry, navigation and one relevant error state. Batch discovered fixes
and confirm the affected screens; stop once the requested flow and observed
defects are resolved. Do not claim a screenshot proves keyboard behavior, data
correctness or end-to-end usability. If no live browser is available, identify
the remaining interaction checks instead of claiming completion of visual QA.
