---
name: de-ai-writing
description: Anti-AI slop and humanization standard for essays, papers, docs, reflections, and git commits: zero AI cliches, zero em-dashes, active voice, natural cadence.
license: Apache-2.0
metadata:
  version: v1
  publisher: antigravity-community
---

# De-AI Writing & Humanization Skill (0% AI Slop Standard)

This skill governs all prose generation, essay writing, reflection paper authoring, academic reporting, and content editing. It enforces natural, authentic, human voice while strictly eliminating all statistical markers of machine-generated text.

---

## 1. Absolute Banned Vocabulary & Human Alternatives

Never use these words in student essays, reflection papers, or reports unless directly quoting source material:

| Banned AI Word | Natural Human Replacement | Banned AI Word | Natural Human Replacement |
| :--- | :--- | :--- | :--- |
| **Endeavour / Endeavor** | Effort, try | **Spearhead** | Lead, run |
| **Ultimately** | In the end, finally | **Bolster** | Strengthen, support |
| **Moreover** | Also, besides | **Articulate** | Express, explain |
| **Furthermore** | Also, in addition | **Elucidate** | Clarify, explain |
| **Nevertheless / Nonetheless** | Still, even so | **Exemplify** | Show, demonstrate |
| **Hence / Thus / Therefore** | So, because of this | **Ascertain** | Find out, learn |
| **Consequently** | As a result | **Utilize** | Use |
| **Subsequently** | Later, afterward | **Mitigate** | Reduce, lessen |
| **Conversely** | On the other hand | **Optimize** | Improve, make better |
| **Notwithstanding** | Despite | **Inherent** | Natural, built-in |
| **Albeit** | Although, even though | **Holistic** | Overall, complete |
| **Predominantly** | Mostly, mainly | **Synergy** | Teamwork, combined effect |
| **Paramount / Pivotal** | Key, main, crucial | **Efficacy** | Effectiveness |
| **Multifaceted** | Varied, complex | **Nuanced** | Detailed, specific |
| **Comprehensive / Robust** | Thorough, solid, strong | **Salient** | Main, important |
| **Profound / Noteworthy** | Deep, notable, clear | **Tangible** | Real, concrete |
| **Leverage** | Use, take advantage of | **Viable / Feasible** | Workable, possible |
| **Facilitate / Foster** | Help, support, build | **Seamless** | Smooth, easy |
| **Underscore / Highlight** | Emphasize, show | **Cutting-edge** | Modern, latest |
| **Delve / Delve into** | Explore, examine, look at | **Unprecedented** | Unusual, rare |
| **Garner** | Receive, collect, gain | **Invaluable** | Very helpful |

---

## 2. Banned Cliché Phrases & Sentence Starters

Eliminate or rewrite these formulaic phrases immediately:
* ❌ `"In today's rapidly evolving world"` / `"In today's technological landscape"` $\rightarrow$ ✅ *"Today"*, or name the actual year/situation directly.
* ❌ `"Plays a pivotal role in"` / `"Plays a crucial role in"` $\rightarrow$ ✅ *"Is key to"*, *"helps"*.
* ❌ `"Serves as a testament to"` $\rightarrow$ ✅ *"Shows"*, *"proves"*.
* ❌ `"It is important to note that"` / `"It is worth mentioning that"` $\rightarrow$ ✅ State the point directly or use *"notably"*.
* ❌ `"A wide array of"` / `"A myriad of"` / `"A plethora of"` $\rightarrow$ ✅ *"Many"*, *"several"*.
* ❌ `"This highlights the importance of"` / `"This underscores the need for"` $\rightarrow$ ✅ *"This shows why"*.
* ❌ `"In conclusion, it can be said that"` / `"In conclusion, it is evident that"` $\rightarrow$ ✅ State the concluding finding directly without throat-clearing.
* ❌ `"Moving forward"` $\rightarrow$ ✅ *"Next"*, *"from now on"*.
* ❌ `"Not only does this X, but it also Y"` $\rightarrow$ ✅ State each point with concrete subject-verb clarity.

---

## 3. Structural AI Pattern Defenses

### A. Kill Throat-Clearing Introductions
* **AI Habit**: Opening essays with vague cosmic generalizations (*"Since the dawn of computing, technology has continually transformed how humanity navigates society..."*).
* **Human Standard**: Start immediately with the concrete topic sentence, specific experience, or direct problem statement (*"During our third-year database laboratory, we evaluated query latency on distributed PostgreSQL clusters..."*).

### B. Eliminate Formulaic Conclusions
* **AI Habit**: Ending with an inflated philosophical sermon (*"Ultimately, this endeavor underscores the paramount importance of continuous innovation and serves as a beacon of hope for future generations..."*).
* **Human Standard**: Summarize the actual technical takeaways, remaining limitations, and practical next steps (*"While the model achieved 92% classification accuracy, performance degraded on noisy sensor packets. Future iterations will add kalman filtering prior to inference."*).

### C. Eliminate Em-Dash Overuse (—)
* Target zero em-dashes in student essays. Use commas, periods, or parentheses instead. Never use em-dashes to create artificial dramatic pauses.

### D. Sentence Length Burstiness & Human Cadence
* AI produces sentences of uniform, medium length (18–24 words).
* Real human writing has high variation: combine short, punchy statements (5–8 words) with detailed explanatory sentences (25+ words).

---

## 4. Bundled CLI Verification Tool (`scripts/de_ai.py`)
Audit or clean any Markdown, text, or DOCX file (Python 3 stdlib; install optional `python-docx` for `.docx` files):
```bash
# Audit any document (MD, TXT, or DOCX with python-docx) for AI tells and slop score
python3 -B <skill-dir>/scripts/de_ai.py audit "Reflection_Essay.md"

# Clean and rewrite document in-place or to a new file
python3 -B <skill-dir>/scripts/de_ai.py clean "draft_essay.md" --out "submission_clean.md"

# Instant text check
python3 -B <skill-dir>/scripts/de_ai.py text "In today's rapidly evolving world, we must leverage cutting-edge tech..."
```
