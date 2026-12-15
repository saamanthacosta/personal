#!/usr/bin/env python3
"""Print the plain text of the personal CV PDF at the repo root.

Read-only helper for the job-form-filler agent. The PDF stays the single
source of truth and is never copied into the repository.
"""

from pathlib import Path

from pypdf import PdfReader

REPO_ROOT = Path(__file__).resolve().parents[2]
CV_PATH = REPO_ROOT / "SamanthaCostaCurriculum.pdf"


def main() -> None:
    if not CV_PATH.is_file():
        raise SystemExit(f"CV not found at {CV_PATH}")
    reader = PdfReader(str(CV_PATH))
    for page in reader.pages:
        print(page.extract_text() or "")


if __name__ == "__main__":
    main()
