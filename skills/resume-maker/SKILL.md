---
name: resume-maker
description: Automated resume builder, compiler, and optimization engine specialized in the official Harvard College / Harvard OCS standard format. Ingests candidate credentials, work history, projects, and education, formats them into strictly 1-page (or 2-page senior) ATS-optimized Harvard resumes, and compiles them via clean HTML/CSS to pixel-perfect PDF (via headless Edge) or LaTeX/DOCX.
allowed-tools:
  - run_command
  - write_file
  - edit_file
  - read_file
disable-model-invocation: true
---

# Harvard Format Resume Maker Engine

The authoritative skill for drafting, structuring, and compiling professional, ATS-compliant resumes built strictly on the **Harvard Office of Career Services (OCS) / Harvard College** resume standard.

---

## 1. The Harvard Resume Standard

The Harvard format is the global gold standard for academic, corporate, technical, and executive resumes. It maximizes content density, readability, and machine (ATS) pass-rates through disciplined typography and structure.

### Universal Formatting Specifications
- **Page Length**: Strictly **1 page** for students, new graduates, and professionals with under 5 years experience. Maximum 2 pages for senior/executive roles.
- **Margins**: Exactly **0.5 in to 0.75 in** (consistent top, bottom, left, right).
- **Typography**: Conservative serif or clean sans-serif:
  - Primary recommendation: **Times New Roman**, **Garamond**, or **Georgia** (traditional).
  - Alternative: **Calibri** or **Arial** (modern neutral).
- **Font Scale Hierarchy**:
  - Candidate Name: **16–20pt** (Bold, Centered or Left).
  - Section Headings: **11–12pt** (Bold, ALL CAPS or Small Caps, with bottom border line).
  - Institution / Company: **10.5–11pt** (Bold).
  - Position Title / Degree: **10–10.5pt** (Italic).
  - Body Text & Bullets: **10–10.5pt** (Regular).
  - Dates & Locations: **10–10.5pt** (Regular or Italic, Right-Aligned).
- **Leading & Line Spacing**: `1.1` to `1.2` line height. No trailing orphan lines.

---

## 2. Structural Section Hierarchy

Candidate Name
Location | Phone | Email | LinkedIn URL | GitHub/Portfolio URL

EDUCATION
University Name, City, State
Degree Name, Major (e.g., Bachelor of Science in Computer Science), Dates
- GPA: 3.8/4.0 | Honors / Dean's List (if applicable)
- Relevant Coursework: Data Structures, Algorithms, Distributed Systems, Cryptography

TECHNICAL SKILLS & CERTIFICATIONS
- Languages: Python, TypeScript, C++, SQL, Go, HTML/CSS
- Frameworks & Tools: React, Node.js, FastAPI, Docker, Git, Linux
- Databases & Cloud: PostgreSQL, SQLite, Supabase, Google Cloud Platform (GCP)
- Certifications: AWS Certified Solutions Architect, CompTIA Security+

EXPERIENCE
Company / Organization Name, City, State
Job Title, Dates
- Action-oriented bullet using Harvard XYZ formula: Accomplished [X], as measured by [Y], by doing [Z].
- Engineered high-throughput pipeline reducing processing latency by 35% across 500K daily transactions.
- Automated deployment verification suite, eliminating manual smoke testing overhead by 4 hours/week.

PROJECTS
Project Title | Tech Stack (e.g., Python, FastAPI, SQLite), Date
- Designed and deployed end-to-end cognitive assistant with sub-second speech recognition inference.
- Implemented HMAC-SHA256 tamper-evident verification protocol to secure distributed grade registries.

---

## 3. The Harvard/Google XYZ Bullet Formula

Every experience and project bullet MUST follow the strict **Action Verb + Context + Quantifiable Metric** formula:

Accomplished [X], as measured by [Y], by doing [Z]

### Golden Rules for Bullets:
1. **Never use personal pronouns**: Never use "I", "me", "my", "we", "our".
2. **Start with a strong power verb**:
   - *Leadership*: Directed, Spearheaded, Coordinated, Orchestrated, Guided.
   - *Technical/Engineering*: Architected, Engineered, Developed, Deployed, Automated, Refactored.
   - *Optimization*: Accelerated, Streamlined, Reduced, Minimized, Enhanced, Scaled.
   - *Research/Analysis*: Benchmarked, Evaluated, Diagnosed, Synthesized, Modelled.
3. **Quantify everything possible**: Percentages (%), speedup (2.5x), raw counts, user base, hours saved, memory reduced.
4. **Zero Fluff**: Eliminate banned passive phrasing (*responsible for, helped with, worked on, duties included*).

---

## 4. ATS (Applicant Tracking System) Compliance Rules

1. **Single-Column Flow**: Never use two-column layouts, tables with sidebars, or floating text boxes.
2. **Zero Graphic Obstructions**: No headshots/photos, skill rating bars, icons, or non-standard vector shapes.
3. **Machine-Readable Metadata**: Standard section names (EDUCATION, EXPERIENCE, PROJECTS, TECHNICAL SKILLS).
4. **Standard Bullet Points**: Standard solid circles.

---

## 5. Pixel-Perfect Compilation Engine (HTML/CSS to PDF)

When generating the deliverable:
1. Copy or populate `templates/harvard_template.html` with candidate data.
2. Compile headless directly to PDF via Chromium, Google Chrome, or Microsoft Edge:
   ```bash
   # macOS
   "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --disable-gpu --no-pdf-header-footer --print-to-pdf="<out_path>/resume.pdf" "file://<in_path>/resume.html"

   # Linux
   google-chrome --headless=new --disable-gpu --no-pdf-header-footer --print-to-pdf="<out_path>/resume.pdf" "file://<in_path>/resume.html"

   # Windows (PowerShell: Edge or Chrome)
   & "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" --headless=new --disable-gpu --no-pdf-header-footer --print-to-pdf="<out_path>\resume.pdf" "file:///<in_path>\resume.html"
   ```
3. Verify that the output strictly measures **1 page** with zero trailing blank sheets.
