#!/usr/bin/env bash
# First-run setup on a laptop after unpacking the repo (internal disk recommended).
# Checks Node against .nvmrc, installs deps, seeds .env.local if missing, builds.
#
# Usage (from repo root):
#   ./scripts/setup-laptop.sh
set -euo pipefail

script_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
root="$(cd "$script_dir/.." && pwd)"
cd "$root"

if [[ ! -f .nvmrc ]]; then
  echo "Missing .nvmrc in $root" >&2
  exit 1
fi

wanted="$(tr -d '[:space:]' < .nvmrc)"
if [[ -z "$wanted" ]]; then
  echo ".nvmrc is empty" >&2
  exit 1
fi

if ! command -v node >/dev/null 2>&1; then
  echo "Node is not installed. Install Node $wanted (nvm/fnm recommended), then re-run." >&2
  exit 1
fi

actual="$(node -v | sed 's/^v//')"
# Accept exact match or same major when .nvmrc is major-only (e.g. "24").
if [[ "$actual" == "$wanted" ]]; then
  :
elif [[ "$wanted" != *.* ]] && [[ "$actual" == "$wanted".* ]]; then
  :
else
  echo "Node version mismatch: want $wanted (from .nvmrc), have v$actual" >&2
  echo "Switch with: nvm use  (or fnm use) then re-run." >&2
  exit 1
fi

echo "Node v$actual OK (wanted $wanted)"

if [[ ! -f package-lock.json ]]; then
  echo "Missing package-lock.json — cannot npm ci." >&2
  exit 1
fi

npm ci

if [[ ! -f .env.local ]]; then
  if [[ ! -f .env.example ]]; then
    echo "Missing .env.example; cannot create .env.local" >&2
    exit 1
  fi
  cp .env.example .env.local
  echo "Created .env.local from .env.example — fill in PAYLOAD_API_URL (or NEXT_PUBLIC_PAYLOAD_API_URL) before expecting artwork data."
else
  echo ".env.local already present; leaving it unchanged."
fi

echo "Running npm run build (sanity check)…"
npm run build

echo "Setup finished. Start with: npm run dev"
