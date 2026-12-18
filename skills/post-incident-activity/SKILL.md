---
name: post-incident-activity
description: Authoritative Post-Incident Activity (PIA) logging and cross-conversation retrieval engine. Use whenever an error, bug, tool failure, or negative event occurs and is fixed, or to search past incident fixes across conversations.
disable-model-invocation: true
---

# Post-Incident Activity (PIA) Engineering Protocol

> "Never debug the same issue twice. Every diagnosed error must leave a permanent, searchable resolution footprint."

---

## 1. When to Use This Skill

Activate this skill in two distinct operational phases:

1. **Pre-Diagnosis / Lookup Phase**:
   - Whenever an unexpected error, build crash, tool timeout, shell syntax failure, or environmental failure occurs.
   - Before launching an exploratory debugging loop, query the global incident registry to see if this exact problem was already root-caused and solved in a prior conversation.

2. **Post-Resolution / Logging Phase**:
   - Immediately after solving a non-trivial error, environmental trap, or bug.
   - Record the incident with exact error signatures, root cause (5 Whys), verified fix, verification test, and preventive rule.

---

## 2. Lookup: How to Check for Past Incident Solutions

Before debugging a problem from scratch, run a fast lookup:

### Option A: Using `incident-tracker` CLI (Recommended)
```bash
incident-tracker query "<error_keyword_or_tool>"
```

### Option B: Using `local-memory` MCP
Call the `recall` tool from the `local-memory` server:
```json
{
  "bank": "incidents",
  "query": "<error_keyword>"
}
```

If an existing incident matches:
- Review the `Verified Fix` and `Verification Command`.
- Apply the verified fix immediately.
- Do not repeat the exploratory debugging loop.

---

## 3. Logging: How to Record a Solved Incident

Once a bug, error, or tool failure is resolved and verified, log it using `incident-tracker log`:

```bash
incident-tracker log \
  --title "<Concise Descriptive Title>" \
  --domain "<Technical Domain: Shell, Crypto, BrowserOS, Git, Node, Python, Hardware, etc.>" \
  --severity "<LOW|MED|HIGH|CRITICAL>" \
  --error "<Exact error string, exception, or stderr signature>" \
  --trigger "<What exact action caused the failure>" \
  --cause "<Technical root cause: why the system/environment failed>" \
  --fix "<Exact surgical fix: code diff, configuration change, or workaround>" \
  --verify "<Concrete command proving resolution>" \
  --rule "<Operational rule or heuristic to prevent future recurrence>"
```

### What Happens Automatically:
1. **Master Incident Ledger Updated**: Appends a row to `<DOCS_DIR>/incidents/Post_Incident_Activity_Log.md`.
2. **Detailed Incident Postmortem Created**: Writes an SRE-grade report to `<DOCS_DIR>/incidents/PIA-YYYYMMDD-XX_<slug>.md`.
3. **Local Memory Synchronized**: Inserts the fact into your configured local memory store (`<LOCAL_MEMORY_DB>`) under bank `incidents`, making it instantly retrievable across future chats.

---

## 4. The 2-Incident Graduation Trigger to Global Rules

If an incident pattern recurs across **2 or more conversations**:
1. Check the existing global rules in `AGENTS.md` / `GEMINI.md`.
2. If the failure mode represents a recurring architectural or operational hazard (e.g., Windows escaping hazards, BrowserOS reconnect behavior), formulate a concise, bullet-proof constraint.
3. Propose or graduate that constraint into the global operational protocol (`RULE[user_global]`).
