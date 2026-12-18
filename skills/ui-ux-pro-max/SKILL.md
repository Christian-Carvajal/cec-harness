---
name: ui-ux-pro-max
description: Searchable UI/UX design-intelligence database and token generator. Use when starting a new website, dashboard, or app UI to select industry-matched color palettes, typography pairings, chart types, layout patterns, and CSS/DTCG tokens (`--design-system`, `--tokens css`). Pair with `impeccable` and `hallmark` (`sloplint.mjs`).
license: MIT
disable-model-invocation: true
---

# UI/UX Pro Max (Design System & Token Lookup)

Provides deterministic, offline BM25 search across curated industry palettes, font pairings, UX rules, chart guidelines, and motion presets (`scripts/search.py` + `data/*.csv`).

> **Scope & Good Fit:** Use this for **color, typography, chart, and layout system selection** on new frontend surfaces. Do not treat it as an override for `impeccable`, `hallmark` (`sloplint.mjs`), or the project's stack (`FRONTEND_STACK_GUIDE.md`).

## Core Commands

Use `python3` or `uv run python` (stdlib only, zero extra packages):

```bash
# 1. Generate a domain-tailored design system + CSS variables
python3 ~/.gemini/config/skills/ui-ux-pro-max/scripts/search.py "<product industry style>" --design-system --tokens css -p "<Project Name>"

# 2. Tune aesthetics (1-10 dials: variance=layout asymmetry, motion=animation intensity, density=spacing)
python3 ~/.gemini/config/skills/ui-ux-pro-max/scripts/search.py "<query>" --design-system --variance 7 --motion 6 --density 5 --tokens css

# 3. Targeted domain query (style, color, typography, chart, ux, landing, motion, icons)
python3 ~/.gemini/config/skills/ui-ux-pro-max/scripts/search.py "<query>" --domain chart
```

## Integration With Project Stack (`FRONTEND_STACK_GUIDE.md`)

1. Pick component primitives by project stack (`meta/astryx` for React 19 enterprise apps, `@base-ui/react` for bespoke custom React UIs, native HTML + CSS tokens for zero-build static sites).
2. Apply optical craft rules in `emil-design-eng` (`concentric border radius`, `optical alignment`, `tabular-nums`, `text-wrap: balance/pretty`, `oklch` 1px image outlines).
3. Strip any neon purple-blue glow defaults; verify final build with `hallmark/scripts/sloplint.mjs`, `verify_ui.js`, and `verify_viewport.js`.
