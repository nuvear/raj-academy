#!/usr/bin/env python3
"""Package the committed source candidate; never package working-tree secrets."""
from __future__ import annotations
import hashlib
import io
import json
from pathlib import Path, PurePosixPath
import subprocess
import sys
import tarfile
import zipfile

if len(sys.argv) != 2:
    raise SystemExit("Usage: python3 scripts/package-source.py /absolute/path/source.zip")
output = Path(sys.argv[1]).expanduser().resolve()
root = Path(__file__).resolve().parent.parent
sha = subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=root, text=True).strip()
archive = subprocess.check_output(["git", "archive", "--format=tar", sha], cwd=root)
excluded_dirs = {".git", "node_modules", "dist", "coverage", "release", ".manus", ".manus-webdev", ".manus-logs", "__pycache__"}
files: list[tuple[str, bytes]] = []
with tarfile.open(fileobj=io.BytesIO(archive), mode="r:") as source:
    for member in source:
        if not member.isfile():
            continue
        path = PurePosixPath(member.name)
        if any(part in excluded_dirs for part in path.parts):
            continue
        if path.name.startswith(".manus-starter"):
            continue
        if path.name == ".env" or (path.name.startswith(".env.") and path.name != ".env.example"):
            continue
        if path.suffix.lower() in {".mov", ".pem", ".key", ".p12", ".pfx"}:
            continue
        stream = source.extractfile(member)
        assert stream is not None
        files.append((str(path), stream.read()))
required = {"pnpm-lock.yaml", "package.json", "Dockerfile", ".env.example", "scripts/seed.ts", "scripts/bootstrap-admin.ts", "client/public/resources/decision-workbook.zip", "docs/REQUIREMENTS.md", "docs/ACCEPTANCE_TESTS.md", "docs/STAGING_DEPLOYMENT.md"}
names = {name for name, _ in files}
missing = required - names
if missing:
    raise SystemExit("Missing required committed files: " + ", ".join(sorted(missing)))
output.parent.mkdir(parents=True, exist_ok=True)
with zipfile.ZipFile(output, "w", compression=zipfile.ZIP_DEFLATED) as bundle:
    for name, content in sorted(files):
        bundle.writestr("Raj-Decision-Learning/" + name, content)
    bundle.writestr("Raj-Decision-Learning/SOURCE_MANIFEST.json", json.dumps({"source_checkpoint": sha, "source_files": len(files), "excluded": sorted(excluded_dirs) + ["secret .env files", "starter metadata", "original reference recording"]}, indent=2) + "\n")
digest = hashlib.sha256(output.read_bytes()).hexdigest()
output.with_suffix(output.suffix + ".sha256").write_text(f"{digest}  {output.name}\n")
print(f"Source checkpoint: {sha}\nArchive: {output}\nFiles: {len(files)}\nSHA-256: {digest}")
