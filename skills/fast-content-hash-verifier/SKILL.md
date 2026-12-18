---
name: fast-content-hash-verifier
description: >-
  Ultra-fast content and word-level integrity verification using xxHash XXH3, BLAKE3, and SHA-256.
  Extracts text from PDF, PPTX, and text documents, canonicalizes word streams, and proves 100%
  extraction accuracy with zero alterations, omissions, or hallucinations.
license: Apache-2.0
metadata:
  version: v1
  publisher: antigravity-community
disable-model-invocation: true
---

# Fast Content & Document Word Integrity Verification Skill

High-performance cryptographic and RAM-speed content hashing to prove 100% fidelity of extracted text, instructions, and document assets.

---

## 1. Core Principles & Capabilities
* **Dual-Layer Integrity**:
  1. *Binary Stream Hash*: Bit-for-bit file integrity (`xxh3_64`, `blake3`, `sha256`).
  2. *Canonical Word Stream Hash*: Extracts text from PDF (`pypdf`), PPTX (`python-pptx`), or documents, normalizes Unicode (NFKC) and whitespace, and hashes the exact sequence of words.
* **Tamper & Hallucination Defense**: Proves that extracted words or instructions match source material with zero alterations or omissions.
* **Speed Profile**:
  - `xxh3_64` / `xxh3_128`: 30-60 GB/s throughput (RAM memory speed).
  - `blake3`: Cryptographic tree-hashing, 5-10x faster than SHA-256.

---

## 2. Global CLI Operations (`fast-hash`)

### Extract & Hash Words from PDF or PPTX
```bash
# Extract and hash document words
fast-hash words "path/to/document.pdf"
fast-hash words "path/to/presentation.pptx"

# Output structured JSON metrics (word count, char count, hashes)
fast-hash words "path/to/document.pdf" --json
```

### Verify 100% Identity Between Source and Extracted Text
```bash
# Proves extracted text matches source PDF/PPTX word-for-word
fast-hash verify "original.pdf" "extracted_notes.md"
fast-hash verify "source.pptx" "extracted_script.txt"
```

### Hash Raw Files & Binary Assets
```bash
fast-hash file "firmware.bin"
fast-hash file "dataset.csv"
```

### Generate Folder Integrity Manifest
```bash
fast-hash manifest "./documents" --out hashmanifest.json
```

---

## 3. Python Integration Pattern
```python
import xxhash
import blake3

def verify_extracted_text(original_words: str, extracted_words: str) -> bool:
    h1 = xxhash.xxh3_128(" ".join(original_words.split()).encode("utf-8")).hexdigest()
    h2 = xxhash.xxh3_128(" ".join(extracted_words.split()).encode("utf-8")).hexdigest()
    return h1 == h2
```
