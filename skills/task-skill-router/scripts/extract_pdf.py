#!/usr/bin/env python3
"""Fast local PDF text extractor with automatic OCR fallback for scanned pages.

Uses PyMuPDF (`fitz`) for instant text-layer extraction and page search, and falls back
automatically on image-only/scanned pages to:
  1. `rapidocr-onnxruntime` (if installed), or
  2. Windows built-in WinRT OCR (`Windows.Media.Ocr`, zero extra installs on Windows 10/11).

Usage:
  python -B extract_pdf.py <file.pdf> --info
  python -B extract_pdf.py <file.pdf> --search "query"
  python -B extract_pdf.py <file.pdf> --pages 1-10,15 --ocr auto
  python -B extract_pdf.py <file.pdf> --pages 1-50 --out extracted.md
"""

from __future__ import annotations

import argparse
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path
from typing import Dict, List, Optional, Set


WIN_OCR_PS = r"""
param([string]$ListJson)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Runtime.WindowsRuntime
$null = [Windows.Media.Ocr.OcrEngine, Windows.Foundation, ContentType=WindowsRuntime]
$null = [Windows.Graphics.Imaging.BitmapDecoder, Windows.Foundation, ContentType=WindowsRuntime]
$null = [Windows.Storage.StorageFile, Windows.Foundation, ContentType=WindowsRuntime]
$asTaskGeneric = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object {
    $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1'
})[0]
function Await-WinRT($op, $resultType) {
    $t = $asTaskGeneric.MakeGenericMethod($resultType).Invoke($null, @($op))
    $t.Wait()
    return $t.Result
}
$engine = [Windows.Media.Ocr.OcrEngine]::TryCreateFromUserProfileLanguages()
if (-not $engine) { throw 'Windows.Media.Ocr language pack unavailable' }
$items = Get-Content -LiteralPath $ListJson -Raw -Encoding UTF8 | ConvertFrom-Json
$out = @{}
foreach ($item in $items) {
    $file = Await-WinRT ([Windows.Storage.StorageFile]::GetFileFromPathAsync($item.path)) ([Windows.Storage.StorageFile])
    $stream = Await-WinRT ($file.OpenAsync([Windows.Storage.FileAccessMode]::Read)) ([Windows.Storage.Streams.IRandomAccessStream])
    $decoder = Await-WinRT ([Windows.Graphics.Imaging.BitmapDecoder]::CreateAsync($stream)) ([Windows.Graphics.Imaging.BitmapDecoder])
    $bitmap = Await-WinRT ($decoder.GetSoftwareBitmapAsync()) ([Windows.Graphics.Imaging.SoftwareBitmap])
    $res = Await-WinRT ($engine.RecognizeAsync($bitmap)) ([Windows.Media.Ocr.OcrResult])
    $lines = @($res.Lines | ForEach-Object { $_.Text })
    $out[[string]$item.page] = ($lines -join "`n")
    $stream.Dispose()
}
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$out | ConvertTo-Json -Compress
"""


def parse_pages(spec: Optional[str], total_pages: int) -> List[int]:
    """Parse 1-based page specs like '1-5,8,12-14' into sorted 0-based indices."""
    if not spec:
        return list(range(total_pages))
    chosen: Set[int] = set()
    for part in spec.split(","):
        part = part.strip()
        if not part:
            continue
        if "-" in part:
            start_s, end_s = part.split("-", 1)
            start = max(1, int(start_s.strip()))
            end = min(total_pages, int(end_s.strip()))
            for p in range(start, end + 1):
                chosen.add(p - 1)
        else:
            p = int(part)
            if 1 <= p <= total_pages:
                chosen.add(p - 1)
    return sorted(chosen)


def load_fitz():
    try:
        import pymupdf  # type: ignore
        return pymupdf
    except ImportError:
        try:
            import fitz  # type: ignore
            return fitz
        except ImportError:
            sys.stderr.write("PyMuPDF is not installed. Run: uv pip install pymupdf (or python -m pip install --user pymupdf)\n")
            sys.exit(2)


def load_rapidocr():
    try:
        from rapidocr_onnxruntime import RapidOCR  # type: ignore
        return RapidOCR()
    except ImportError:
        return None


def ocr_pages_windows(doc, page_indices: List[int], dpi: int) -> Dict[int, str]:
    """Batch OCR rendered pages via Windows 10/11 built-in Windows.Media.Ocr."""
    if os.name != "nt" or not shutil.which("powershell.exe"):
        return {}
    with tempfile.TemporaryDirectory(prefix="pdf_winocr_") as tmp:
        tmp_path = Path(tmp)
        ps_file = tmp_path / "run_ocr.ps1"
        ps_file.write_text(WIN_OCR_PS, encoding="utf-8")
        items = []
        for idx in page_indices:
            img_path = tmp_path / f"page_{idx + 1}.png"
            pix = doc[idx].get_pixmap(dpi=dpi)
            pix.save(str(img_path))
            items.append({"page": idx + 1, "path": str(img_path)})
        list_file = tmp_path / "pages.json"
        list_file.write_text(json.dumps(items), encoding="utf-8")
        proc = subprocess.run(
            ["powershell.exe", "-NoProfile", "-ExecutionPolicy", "Bypass", "-File", str(ps_file), str(list_file)],
            capture_output=True,
            text=True,
            encoding="utf-8",
            errors="replace",
            timeout=max(60, 10 * len(page_indices)),
        )
        if proc.returncode != 0 or not proc.stdout.strip():
            sys.stderr.write(f"Note: Windows OCR skipped ({proc.stderr.strip()[:160]})\n")
            return {}
        data = json.loads(proc.stdout.strip())
        return {int(k) - 1: str(v).strip() for k, v in data.items() if str(v).strip()}


def ocr_pages(doc, page_indices: List[int], dpi: int) -> Dict[int, str]:
    if not page_indices:
        return {}
    rapid = load_rapidocr()
    if rapid is not None:
        out: Dict[int, str] = {}
        for idx in page_indices:
            pix = doc[idx].get_pixmap(dpi=dpi)
            result, _ = rapid(pix.tobytes("png"))
            if result:
                txt = "\n".join(line[1] for line in result if len(line) >= 2 and line[1]).strip()
                if txt:
                    out[idx] = txt
        return out
    if os.name == "nt":
        return ocr_pages_windows(doc, page_indices, dpi)
    sys.stderr.write("Note: No OCR backend installed (install rapidocr-onnxruntime on supported Python versions).\n")
    return {}


def main(argv: Optional[List[str]] = None) -> int:
    parser = argparse.ArgumentParser(description="Fast PDF text extraction with automatic OCR fallback.")
    parser.add_argument("pdf", help="Path to PDF file")
    parser.add_argument("--info", action="store_true", help="Print page count and text-layer vs scanned summary")
    parser.add_argument("--pages", help="1-based page ranges, e.g. 1-10,15")
    parser.add_argument("--search", help="Case-insensitive text-layer substring/regex search across pages (does not run OCR; run --info first on scanned PDFs)")
    parser.add_argument("--ocr", choices=["off", "auto", "force"], default="auto", help="OCR mode (default: auto)")
    parser.add_argument("--dpi", type=int, default=180, help="Render DPI for OCR pages (default: 180)")
    parser.add_argument("--min-chars", type=int, default=25, help="Chars below which a page triggers auto OCR")
    parser.add_argument("--max-chars", type=int, default=40000, help="Truncate stdout output past this many chars (0=unlimited)")
    parser.add_argument("--out", help="Optional Markdown/text file path to write full output")
    args = parser.parse_args(argv)

    pdf_path = Path(args.pdf)
    if not pdf_path.is_file():
        sys.stderr.write(f"File not found: {pdf_path}\n")
        return 1

    fitz = load_fitz()
    doc = fitz.open(str(pdf_path))
    total = len(doc)
    indices = parse_pages(args.pages, total)

    if args.info:
        text_pages = 0
        scanned_pages: List[int] = []
        for idx in indices:
            if len(doc[idx].get_text("text").strip()) >= args.min_chars:
                text_pages += 1
            else:
                scanned_pages.append(idx + 1)
        print(f"File: {pdf_path.name}")
        print(f"Pages: {total} (inspected: {len(indices)})")
        print(f"Text-layer pages: {text_pages} | Low-text/scanned pages: {len(scanned_pages)}")
        if scanned_pages:
            preview = ", ".join(str(p) for p in scanned_pages[:20])
            suffix = " ..." if len(scanned_pages) > 20 else ""
            print(f"Scanned page numbers: {preview}{suffix}")
        return 0

    if args.search:
        try:
            pat = re.compile(args.search, re.IGNORECASE)
        except re.error:
            pat = re.compile(re.escape(args.search), re.IGNORECASE)
        hits = 0
        for idx in indices:
            txt = doc[idx].get_text("text")
            matches = list(pat.finditer(txt))
            if matches:
                hits += len(matches)
                snippets = [
                    re.sub(r"\s+", " ", txt[max(0, m.start() - 60) : min(len(txt), m.end() + 80)]).strip()
                    for m in matches[:3]
                ]
                print(f"Page {idx + 1} ({len(matches)} match(es)): " + " | ".join(snippets))
        if hits == 0:
            print(f"No text-layer matches for {args.search!r}. Run with --info to check if pages are scanned.")
        return 0

    raw_texts: Dict[int, str] = {idx: doc[idx].get_text("text").strip() for idx in indices}
    need_ocr = [
        idx for idx in indices
        if args.ocr == "force" or (args.ocr == "auto" and len(raw_texts[idx]) < args.min_chars)
    ]
    ocr_results = ocr_pages(doc, need_ocr, dpi=args.dpi) if need_ocr else {}

    chunks: List[str] = []
    for idx in indices:
        if idx in ocr_results:
            chunks.append(f"## Page {idx + 1} [OCR]\n\n{ocr_results[idx]}\n")
        else:
            chunks.append(f"## Page {idx + 1}\n\n{raw_texts[idx]}\n")

    full_output = "\n".join(chunks)
    if args.out:
        out_path = Path(args.out)
        out_path.write_text(full_output, encoding="utf-8")
        print(f"Wrote {len(indices)} pages ({len(full_output)} chars, OCR pages: {len(ocr_results)}) to {out_path}")
        return 0

    if args.max_chars and len(full_output) > args.max_chars:
        print(full_output[: args.max_chars])
        print(f"\n[Truncated at {args.max_chars} chars of {len(full_output)} total. Narrow with --pages or write --out <file>.]")
    else:
        print(full_output)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
