#!/usr/bin/env python3
"""Generate the small checked-in workbook ZIP deterministically from original Markdown."""
from pathlib import Path
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

root = Path(__file__).resolve().parents[1] / "client" / "public" / "resources"
with ZipFile(root / "decision-workbook.zip", "w", compression=ZIP_DEFLATED) as archive:
    for name in ["course-guide.md", "decision-brief.md", "evidence-and-options.md", "commit-and-review.md"]:
        item = ZipInfo(name, date_time=(2026, 1, 1, 0, 0, 0))
        item.compress_type = ZIP_DEFLATED
        item.external_attr = 0o644 << 16
        archive.writestr(item, (root / name).read_bytes())
print("Generated client/public/resources/decision-workbook.zip from four original worksheets.")
