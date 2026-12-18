---
name: ecc-jit-manager
description: Autonomous Just-In-Time (JIT) skill and agent acquisition engine from ECC Universal (affaan-m/ECC). Discovers, selectively installs, and gates ECC capabilities into workspace .agents/ without token bloat or user interruptions.
disable-model-invocation: true
---

# ECC Just-In-Time (JIT) Skill Manager

Autonomous orchestration engine for acquiring domain skills, frameworks, and specialized subagents from `ecc-universal` (`affaan-m/ECC`) on demand.

---

## 1. Core Principles

- **Zero User Friction**: The agent autonomously acquires missing stack skills without prompting or requiring explicit user commands.
- **Anti-Muda & Zero Token Bloat**: Never perform a global blanket install of all 300+ skills. Install strictly into the workspace `.agents/` directory on demand (`--target antigravity`).
- **Security & Integrity Gate**: Every imported skill must pass `skillspector scan <path> --no-llm` ($\le 15$ score) before execution.
- **Audit Trail**: Record imported skills in your project commit history or local changelog.

---

## 2. Autonomous Trigger Conditions

Activate this workflow whenever:
1. The user requests work in a programming language, framework, or cloud tool not currently covered by global skills (e.g. Rust, Go, Swift, Kotlin, PyTorch, Kubernetes, Docker, Terraform).
2. The user requests a complex architectural review, TDD cycle, or security audit that benefits from an ECC specialized subagent persona (e.g. `security-auditor`, `refactor-planner`, `db-architect`).
3. The current workspace `.agents/` directory lacks the target domain guidance.

---

## 3. Execution Pipeline

```mermaid
flowchart TD
    Detect["1. Task Ingestion & Stack Detection"] --> Catalog["2. ECC Catalog Query"]
    Catalog --> Install["3. Surgical Workspace Install"]
    Install --> Gate["4. NVIDIA SkillSpector Scan (<= 15)"]
    Gate --> Log["5. Record Import in Project History"]
    Log --> Execute["6. Autonomous Execution"]
```

### Step 1: Catalog Discovery
Check if the requested stack or skill exists in the ECC catalog:
```powershell
# Search components
npx ecc-universal@2.2.3 catalog components --family language
# Or consult with natural language
npx ecc-universal@2.2.3 consult "<topic or stack>"
```

### Step 2: Surgical Workspace Installation
Install only the specific module into the project workspace:
```powershell
# By Skill ID
npx ecc-universal@2.2.3 install --target antigravity --skills <skill-id>

# By Language Stack
npx ecc-universal@2.2.3 install --target antigravity <language>
```

### Step 3: NVIDIA SkillSpector Gate
Verify safety of the newly downloaded skill files:
```powershell
skillspector scan .agents/skills/<skill-id> --no-llm
```
- If score $\le 15$: Approved for execution.
- If score $> 15$: Abort execution, purge directory, and report finding.

### Step 4: Record Import
Commit or log the workspace skill addition so the team knows why it was introduced:
```bash
git status --short .agents/skills/<skill-id>
```

### Step 5: Immediate Task Execution
Proceed immediately with the user's coding, refactoring, or review task using the newly armed skill instructions.
