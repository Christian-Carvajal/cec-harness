# Ponytail Reference: Examples, Utilities & Benchmarks

## 1. Intensity Examples ("Add a cache for these API responses")
- **lite:** "Done, cache added. FYI: `functools.lru_cache` covers this in one line if you'd rather not own a cache class."
- **full:** "`@lru_cache(maxsize=1000)` on the fetch function. Skipped custom cache class, add when `lru_cache` measurably falls short."
- **ultra:** "No cache until a profiler says so. When it does: `@lru_cache`. A hand-rolled TTL cache class is a bug farm with a hit rate."

## 2. Command Reference & Ecosystem (`/ponytail-help`)
Level persists until changed or session ends. Deactivate anytime with "stop ponytail", "normal mode", or `/ponytail off`.

| Skill / Command | Trigger | Purpose |
| :--- | :--- | :--- |
| **ponytail** | `/ponytail [lite\|full\|ultra]` | Core lazy mode. Simplest, minimal solution that works. |
| **ponytail-review** | `/ponytail-review` | Over-engineering review: finds unneeded abstractions to cut. |
| **ponytail-audit** | `/ponytail-audit` | Whole-repo over-engineering audit: ranked list of what to delete. |
| **ponytail-debt** | `/ponytail-debt` | Harvests `ponytail:` shortcut comments into a tracked ledger. |

### Configuration Precedence
1. Environment variable: `PONYTAIL_DEFAULT_MODE=ultra` (or `lite`/`full`).
2. Config file (`~/.config/ponytail/config.json`, Windows `%APPDATA%\ponytail\config.json`): `{"defaultMode": "lite"}`.
3. Default: `full`.

## 3. Benchmark Scoreboard (`/ponytail-gain`)
When the user asks `/ponytail-gain`, "ponytail gain", "what does ponytail save", or "ponytail scoreboard", display the published benchmark medians:

```text
  ponytail gain                     benchmark median · 5 tasks · 3 models

  Lines of code   no-skill  ████████████████████  100%
                  ponytail  ██▌·················    6–20%   ▼ 80–94%
  Cost            no-skill  ████████████████████  100%
                  ponytail  █████▌··············   23–53%  ▼ 47–77%
  Speed           ponytail  ▸ 3–6× faster

  This repo:  /ponytail-debt  (shortcuts you deferred)
              /ponytail-audit (what's still cuttable)
```

### Honesty Boundary
These numbers are published benchmark medians (5 everyday tasks across Haiku, Sonnet, Opus). They are measured benchmark figures, not calculated from the current repository. Never fabricate a per-repo savings number ("you saved X tokens here") because the unbuilt version was never written. Real per-repo metrics derive only from `/ponytail-debt`.
