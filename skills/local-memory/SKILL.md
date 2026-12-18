---
name: local-memory
description: Durable local SQLite memory via remember, recall, update, forget, and stats using explicit banks (preferences, project:<key>, session_handoff).
---

# Local Memory Workflow

## Principles
1. **Explicit Banks Required**:
   - `preferences`: User-specific global coding habits, formatting preferences, communication choices.
   - `project:<key>`: Durable project architecture decisions, pinned conventions, or historical resolutions. Stable project keys must not expose private user home paths.
   - `session_handoff`: Cross-session state pointers for fresh-tab continuity (cap <= 5 active entries).
   - Never perform cross-bank searches or allow bank ambiguity. Note that bank separation is organizational, not an access-control boundary.

2. **Factual Discipline**:
   - Store concise, verified facts with provenance and timestamp.
   - Distinguish facts from subjective inferences.
   - Check for duplicates before creating new records.
   - Update or forget by exact integer record ID.

3. **Strict Privacy & Safety**:
   - Never store secrets, API tokens, passwords, private PII, or raw tool logs in memory.
   - Current user instructions and verified source code always override stale memory records.
   - Code structure belongs in the Codebase Memory graph; project lessons belong in Hindsight.

4. **Tool Verification & Realism**:
   - Connected MCP tools (unprefixed): `remember`, `recall`, `update`, `forget`, `stats`.
   - Confirm bank and exact record ID before `update` or `forget`; never promise forensic erasure of external logs or backups.
   - All operations execute against your configured local SQLite store (`<LOCAL_MEMORY_DB>`) with zero remote network egress (note local storage does not mean LLM inference itself is local).
