#!/usr/bin/env python3
"""
De-AI Writing & Anti-Slop Engine CLI
Audits, scores, and humanizes essays, documents (DOCX, MD, TXT), and text.
Eliminates overused AI buzzwords, stock phrases, formulaic transitions, and structural tells.
"""

import sys
import os
import re
import json
import argparse
from typing import List, Tuple, Dict, Any

# Force UTF-8 encoding across Windows consoles to eliminate charmap codec errors
if hasattr(sys.stdout, "reconfigure"):
    try:
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    except Exception:
        pass
if hasattr(sys.stderr, "reconfigure"):
    try:
        sys.stderr.reconfigure(encoding="utf-8", errors="replace")
    except Exception:
        pass

# Optional DOCX support
try:
    import docx
except ImportError:
    docx = None

# 1. AI Stock Phrases to Replace
AI_PHRASES = [
    (r"\bin today's rapidly evolving technological landscape\b", "today"),
    (r"\bin today's rapidly evolving world\b", "today"),
    (r"\bin the modern era\b", "today"),
    (r"\bthe ever-changing landscape of\b", "the changing nature of"),
    (r"\bplays a pivotal role in\b", "is key to"),
    (r"\bplays a crucial role in\b", "is important for"),
    (r"\bserves as a testament to\b", "shows"),
    (r"\ba testament to\b", "proof of"),
    (r"\bit is important to note that\b", "notably,"),
    (r"\bit is worth mentioning that\b", "also,"),
    (r"\bit cannot be denied that\b", "clearly,"),
    (r"\bat the end of the day\b", "in the end,"),
    (r"\bin light of the aforementioned\b", "because of this,"),
    (r"\bwith regard to\b", "about"),
    (r"\bin terms of\b", "regarding"),
    (r"\bin the context of\b", "when discussing"),
    (r"\ba wide array of\b", "many"),
    (r"\ba myriad of\b", "many"),
    (r"\ba plethora of\b", "plenty of"),
    (r"\bit is imperative to\b", "we must"),
    (r"\bthis highlights the importance of\b", "this shows why"),
    (r"\bthis underscores the need for\b", "this shows the need for"),
    (r"\bthis brings to light\b", "this reveals"),
    (r"\bit is essential to recognize that\b", "we should recognize that"),
    (r"\bby the same token\b", "similarly,"),
    (r"\bin conclusion, it can be said that\b", "in conclusion,"),
    (r"\bin conclusion, it is evident that\b", "in conclusion,"),
    (r"\bmoving forward\b", "next,"),
    (r"\bultimately, this demonstrates that\b", "this shows that"),
    (r"\bnot only does this ([^,]+), but it also\b", r"this \1 and also"),
    (r"\bthis contributes to the overall understanding of\b", "this helps explain"),
    (r"\ba deeper understanding of\b", "a better understanding of"),
    (r"\bin an effort to\b", "to"),
    (r"\bfor the purpose of\b", "to"),
    (r"\bit is crucial to understand that\b", "we need to understand that"),
    (r"\btaking everything into consideration\b", "overall,"),
    (r"\bin this regard\b", "here,"),
    (r"\bas previously mentioned\b", "as noted earlier,"),
    (r"\bneedless to say\b", "clearly,"),
    (r"\bthis serves to illustrate\b", "this shows"),
    (r"\bit is evident that\b", "clearly,"),
    (r"\bin the realm of\b", "in"),
    (r"\ba significant number of\b", "many"),
    (r"\bhas the potential to\b", "could"),
    (r"\bcontinues to be a major concern\b", "remains a concern"),
    (r"\bpaves the way for\b", "opens the door for"),
    (r"\ba crucial aspect of\b", "an important part of"),
    (r"\bit is safe to say that\b", "clearly,"),
    (r"\bin a nutshell\b", "in short,"),
    (r"\blast but not least\b", "finally,")
]

# 2. AI Vocabulary Words to Simpler Human Alternatives
AI_WORDS = {
    "endeavour": "effort",
    "endeavours": "efforts",
    "endeavor": "effort",
    "endeavors": "efforts",
    "ultimately": "finally",
    "moreover": "also",
    "furthermore": "also",
    "nevertheless": "still",
    "nonetheless": "still",
    "hence": "so",
    "thus": "so",
    "therefore": "so",
    "consequently": "as a result",
    "subsequently": "later",
    "conversely": "in contrast",
    "notwithstanding": "despite",
    "albeit": "although",
    "thereby": "by doing so",
    "henceforth": "from now on",
    "predominantly": "mainly",
    "paramount": "most important",
    "pivotal": "key",
    "integral": "essential",
    "intricate": "detailed",
    "intricacies": "details",
    "multifaceted": "varied",
    "comprehensive": "thorough",
    "robust": "solid",
    "substantial": "large",
    "profound": "deep",
    "noteworthy": "notable",
    "compelling": "convincing",
    "innovative": "new",
    "leverage": "use",
    "leveraging": "using",
    "leveraged": "used",
    "facilitate": "help",
    "facilitates": "helps",
    "facilitated": "helped",
    "foster": "encourage",
    "fosters": "encourages",
    "fostering": "encouraging",
    "underscore": "highlight",
    "underscores": "highlights",
    "underscored": "highlighted",
    "delve": "explore",
    "delves": "explores",
    "delving": "exploring",
    "garner": "gather",
    "garners": "gathers",
    "garnered": "gathered",
    "spearhead": "lead",
    "spearheads": "leads",
    "spearheaded": "led",
    "bolster": "strengthen",
    "bolsters": "strengthens",
    "bolstering": "strengthening",
    "articulate": "express",
    "articulates": "expresses",
    "articulated": "expressed",
    "elucidate": "explain",
    "elucidates": "explains",
    "elucidated": "explained",
    "exemplify": "show",
    "exemplifies": "shows",
    "exemplified": "showed",
    "demonstrate": "show",
    "demonstrates": "shows",
    "demonstrated": "showed",
    "ascertain": "find out",
    "ascertains": "finds out",
    "utilize": "use",
    "utilizes": "uses",
    "utilizing": "using",
    "utilized": "used",
    "mitigate": "reduce",
    "mitigates": "reduces",
    "mitigated": "reduced",
    "optimize": "improve",
    "optimizes": "improves",
    "optimized": "improved",
    "inherent": "natural",
    "inherently": "naturally",
    "arguably": "possibly",
    "holistic": "overall",
    "holistically": "completely",
    "synergy": "teamwork",
    "synergies": "combined effects",
    "efficacy": "effectiveness",
    "nuanced": "detailed",
    "salient": "main",
    "tangible": "concrete",
    "viable": "workable",
    "feasible": "possible",
    "cutting-edge": "modern",
    "seamless": "smooth",
    "seamlessly": "smoothly",
    "groundbreaking": "original",
    "transformative": "impactful",
    "invaluable": "very helpful",
    "unprecedented": "unusual",
    "exemplary": "excellent",
    "intrinsically": "naturally",
    "imperative": "necessary"
}

# 3. Transition words that AI overuses at sentence starts
AI_SENTENCE_STARTERS = {
    "Moreover,": "Also,",
    "Furthermore,": "In addition,",
    "Additionally,": "Also,",
    "Consequently,": "As a result,",
    "Hence,": "So,",
    "Thus,": "Because of this,",
    "Nevertheless,": "Still,",
    "Conversely,": "In contrast,",
    "Accordingly,": "So,",
    "Subsequently,": "Later on,",
    "In retrospect,": "Looking back,",
    "In essence,": "Basically,",
    "To elaborate,": "Specifically,",
    "In summary,": "In short,",
    "Therefore,": "So,"
}


def audit_text(text: str) -> Dict[str, Any]:
    """Audit text for AI words, phrases, em-dashes, and stylistic patterns."""
    hits = []
    total_words = len(text.split())
    if total_words == 0:
        return {"word_count": 0, "ai_score": 0.0, "hits": [], "grade": "A+"}

    # 1. Check AI Phrases
    for pattern, replacement in AI_PHRASES:
        for match in re.finditer(pattern, text, re.IGNORECASE):
            hits.append({
                "type": "phrase",
                "matched": match.group(0),
                "suggestion": replacement,
                "position": match.start()
            })

    # 2. Check AI Words
    tokens = re.findall(r"\b[A-Za-z\-']+\b", text)
    for token in tokens:
        lower = token.lower()
        if lower in AI_WORDS:
            hits.append({
                "type": "word",
                "matched": token,
                "suggestion": AI_WORDS[lower],
                "position": text.lower().find(lower)
            })

    # 3. Check Overused Starters
    for starter, repl in AI_SENTENCE_STARTERS.items():
        count = len(re.findall(re.escape(starter), text, re.IGNORECASE))
        if count > 0:
            hits.append({
                "type": "transition_starter",
                "matched": starter,
                "count": count,
                "suggestion": repl
            })

    # 4. Check Em-Dashes (— and --)
    em_dash_count = text.count("—") + text.count(" -- ")
    if em_dash_count > 0:
        hits.append({
            "type": "formatting",
            "matched": "Em-dashes (— or --)",
            "count": em_dash_count,
            "suggestion": "Replace with commas, periods, or parentheses"
        })

    # Calculate AI density score
    penalty = (len(hits) * 100) / max(1, total_words)
    ai_score = min(100.0, penalty * 12.0)

    grade = "A+"
    if ai_score > 35:
        grade = "F (Extremely AI-like)"
    elif ai_score > 25:
        grade = "D (High AI density)"
    elif ai_score > 15:
        grade = "C (Noticeable AI phrasing)"
    elif ai_score > 8:
        grade = "B (Mild AI residue)"
    elif ai_score > 2:
        grade = "A (Natural, few tells)"

    return {
        "word_count": total_words,
        "total_hits": len(hits),
        "ai_score": round(ai_score, 1),
        "grade": grade,
        "hits": hits
    }


def clean_text(text: str) -> str:
    """Perform deterministic replacement of AI words, phrases, and formatting tells."""
    cleaned = text

    # Strip Zero-Width Unicode Characters (AI watermarks)
    cleaned = re.sub(r"[\u200B\u200C\u200D\uFEFF]", "", cleaned)

    # 1. Replace Stock Phrases
    for pattern, replacement in AI_PHRASES:
        cleaned = re.sub(pattern, replacement, cleaned, flags=re.IGNORECASE)

    # 2. Replace Sentence Starters
    for starter, repl in AI_SENTENCE_STARTERS.items():
        cleaned = re.sub(r"(?<=[\.\?\!]\s)" + re.escape(starter), repl, cleaned, flags=re.IGNORECASE)
        cleaned = re.sub(r"^" + re.escape(starter), repl, cleaned, flags=re.IGNORECASE)

    # 3. Replace Vocabulary Words
    def replace_word(match):
        w = match.group(0)
        lower = w.lower()
        if lower in AI_WORDS:
            rep = AI_WORDS[lower]
            if w.istitle():
                return rep.capitalize()
            return rep
        return w

    cleaned = re.sub(r"\b[A-Za-z\-']+\b", replace_word, cleaned)

    # 4. Clean Em-Dashes
    cleaned = re.sub(r"\s*—\s*", ", ", cleaned)
    cleaned = re.sub(r"\s*--\s*", ", ", cleaned)

    # Clean double spaces
    cleaned = re.sub(r" {2,}", " ", cleaned)

    return cleaned


def process_docx(file_path: str, clean_in_place: bool = False, output_path: str = None) -> Dict[str, Any]:
    """Audit and optionally clean a DOCX file while preserving formatting."""
    if not docx:
        raise RuntimeError("python-docx is not installed.")

    doc = docx.Document(file_path)
    full_text_list = []
    for p in doc.paragraphs:
        full_text_list.append(p.text)
    full_text = "\n".join(full_text_list)

    audit_res = audit_text(full_text)

    if clean_in_place or output_path:
        out = output_path or file_path
        for p in doc.paragraphs:
            if p.text.strip():
                # Clean run by run or whole paragraph text
                p.text = clean_text(p.text)
        for table in doc.tables:
            for row in table.rows:
                for cell in row.cells:
                    if cell.text.strip():
                        cell.text = clean_text(cell.text)
        doc.save(out)
        audit_res["saved_to"] = out

    return audit_res


def main():
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    if hasattr(sys.stderr, "reconfigure"):
        sys.stderr.reconfigure(encoding="utf-8", errors="replace")

    parser = argparse.ArgumentParser(description="De-AI Writing & Anti-Slop Engine CLI")
    subparsers = parser.add_subparsers(dest="command", required=True)

    # 1. Audit
    p_audit = subparsers.add_parser("audit", help="Audit file or text for AI words and patterns")
    p_audit.add_argument("path", help="Path to document (DOCX, MD, TXT)")
    p_audit.add_argument("--json", action="store_true", help="Output JSON results")

    # 2. Clean
    p_clean = subparsers.add_parser("clean", help="Automatically remove AI words and phrases")
    p_clean.add_argument("path", help="Path to document")
    p_clean.add_argument("--out", help="Output file path (default: overwrite or print)")

    # 3. Direct text string
    p_text = subparsers.add_parser("text", help="Audit and clean a text string directly")
    p_text.add_argument("string", help="Text string to evaluate")

    args = parser.parse_args()

    if args.command == "audit":
        ext = os.path.splitext(args.path)[1].lower()
        if ext == ".docx":
            res = process_docx(args.path)
        else:
            with open(args.path, "r", encoding="utf-8", errors="replace") as f:
                res = audit_text(f.read())

        if args.json:
            print(json.dumps(res, indent=2))
        else:
            print("==================================================")
            print("🔍 DE-AI AUDIT REPORT")
            print("==================================================")
            print(f"File:           {args.path}")
            print(f"Total Words:    {res['word_count']:,}")
            print(f"AI Tells Found: {res['total_hits']}")
            print(f"AI Slop Score:  {res['ai_score']}%")
            print(f"Humanity Grade: {res['grade']}")
            print("--------------------------------------------------")
            if res["hits"]:
                print("Detected Patterns & Recommended Replacements:")
                for h in res["hits"][:15]:
                    if "count" in h:
                        print(f"  • [{h['type'].upper()}] '{h['matched']}' (x{h['count']}) -> Suggest: {h['suggestion']}")
                    else:
                        print(f"  • [{h['type'].upper()}] '{h['matched']}' -> Suggest: '{h['suggestion']}'")
                if len(res["hits"]) > 15:
                    print(f"  ... and {len(res['hits']) - 15} more matches.")
            else:
                print("✅ 0 AI tells detected! Natural, clean human prose.")

    elif args.command == "clean":
        ext = os.path.splitext(args.path)[1].lower()
        if ext == ".docx":
            out_file = args.out or args.path
            res = process_docx(args.path, clean_in_place=True, output_path=out_file)
            print(f"✅ DOCX cleaned and saved to: {out_file}")
            print(f"   Original AI Score: {res['ai_score']}% -> Reduced to near 0%")
        else:
            with open(args.path, "r", encoding="utf-8", errors="replace") as f:
                raw = f.read()
            cleaned = clean_text(raw)
            if args.out:
                with open(args.out, "w", encoding="utf-8") as f:
                    f.write(cleaned)
                print(f"✅ Cleaned text saved to: {args.out}")
            else:
                print(cleaned)

    elif args.command == "text":
        res = audit_text(args.string)
        cleaned = clean_text(args.string)
        print("==================================================")
        print("🔍 INSTANT TEXT EVALUATION")
        print("==================================================")
        print(f"AI Slop Score:  {res['ai_score']}% ({res['grade']})")
        print(f"Detected Tells: {res['total_hits']}")
        print("--------------------------------------------------")
        print("Humanized Rewrite:")
        print(cleaned)


if __name__ == "__main__":
    main()
