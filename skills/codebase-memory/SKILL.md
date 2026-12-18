---
name: codebase-memory
description: AST graph symbol discovery, call tracing, and impact analysis via Codebase Memory MCP with Scout/Verify/Auditor coverage checks.
---

# Codebase Memory Workflow

## Step-by-Step Task Instructions

1. **Establish Project & Freshness**:
   - Call `list_projects` to verify registered projects and root paths.
   - Check index freshness using `index_status(repo_path="...")`. If indexing is missing or stale, run `index_repository(repo_path="...")`.

2. **Graph-First Symbol Discovery**:
   - Use `search_graph(query="...")` to locate classes, functions, interfaces, and methods across the graph.
   - Use `get_architecture()` for a high-level component and module map.

3. **Relationship Tracing**:
   - Use `trace_path(source="...", target="...")` or `query_graph(...)` to inspect caller/callee relationships, inheritance, and imports across file boundaries.

4. **Exact Code Snippets**:
   - Use `get_code_snippet(file_path="...", symbol_name="...")` or `get_file_outline(file_path="...")` to view verified AST-extracted definitions without reading entire files into context.

5. **Coverage, Rigor Tiers & Text Fallback**:
   - Verify coverage with `check_index_coverage(path="...")`; inspect pagination on large traces (`get_graph_schema` before custom `query_graph`).
   - Match evidence mode to stakes: **Scout** (provisional lookup), **Verify** (default: material source + relevant traces), **Auditor** (bounded exhaustive review: fresh index, pagination, both call directions, explicit limits).
   - An absent graph edge or clean coverage report alone never proves a dependency is absent; verify literal strings, config, dynamic dispatch, and stale/excluded ranges via scoped `rg` and `read_file`.
   - When delegating to a subagent, pass repo path, query scope, evidence paths, coverage gaps, and already-checked source. Keep durable decisions in `local-memory`.
