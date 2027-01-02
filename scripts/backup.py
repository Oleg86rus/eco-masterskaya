#!/usr/bin/env python3
"""Резервная копия проекта. Хранит последние 7 архивов."""
import os
import zipfile
from datetime import datetime

ROOT = os.environ.get("PROJECT_ROOT", "/workspace/artifacts/eco-masterskaya")
OUT = os.environ.get("BACKUP_DIR", "/workspace/artifacts/backups")
SKIP = {"node_modules", ".next", ".git", "__pycache__"}
SKIP_FILES = {".env", ".env.local", ".env.production"}
KEEP = 7

def main():
    os.makedirs(OUT, exist_ok=True)
    stamp = datetime.now().strftime("%Y%m%d-%H%M")
    name = f"eco-masterskaya-{stamp}.zip"
    path = os.path.join(OUT, name)
    with zipfile.ZipFile(path, "w", zipfile.ZIP_DEFLATED) as z:
        for dirpath, dirs, files in os.walk(ROOT):
            dirs[:] = [d for d in dirs if d not in SKIP]
            for f in files:
                if f in SKIP_FILES or f.startswith(".env."):
                    continue
                full = os.path.join(dirpath, f)
                rel = os.path.relpath(full, os.path.dirname(ROOT))
                z.write(full, rel)
    archives = sorted(
        [os.path.join(OUT, f) for f in os.listdir(OUT) if f.endswith(".zip")],
        key=os.path.getmtime,
    )
    for old in archives[:-KEEP]:
        os.remove(old)
    print(f"backup: {path} ({os.path.getsize(path)} bytes)")

if __name__ == "__main__":
    main()
