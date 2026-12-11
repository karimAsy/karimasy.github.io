#!/usr/bin/env bash
set -euo pipefail

# Quick uploader for https://karimasy.github.io
REPO_URL="https://github.com/karimAsy/karimasy.github.io.git"
MSG="${1:-Update academic portfolio site}"

if [ ! -d ".git" ]; then
  git init -b main
  git remote add origin "$REPO_URL"
fi

git add -A
if git diff --cached --quiet; then
  echo "[OK] No changes to commit."
else
  git commit -m "$MSG"
fi

git push -u origin main
echo "[OK] Deployed! Check https://karimasy.github.io in ~60 seconds."
