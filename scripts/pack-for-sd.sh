#!/usr/bin/env bash
# Copy this repo to a target path (e.g. an SD card) for laptop transfer.
# Excludes node_modules, .next, .turbo, .DS_Store (slow / machine-specific).
# Includes .git (all branches) and .env.local (secrets travel with the card).
#
# Usage:
#   ./scripts/pack-for-sd.sh /Volumes/CARD/acolorfulhistory.com
#   ./scripts/pack-for-sd.sh --dry-run /Volumes/CARD/acolorfulhistory.com
set -euo pipefail

dry_run=0
target=""

usage() {
  echo "Usage: $0 [--dry-run] <target-path>" >&2
  exit 1
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    --dry-run)
      dry_run=1
      shift
      ;;
    -h|--help)
      usage
      ;;
    -*)
      echo "Unknown option: $1" >&2
      usage
      ;;
    *)
      if [[ -n "$target" ]]; then
        echo "Unexpected argument: $1" >&2
        usage
      fi
      target="$1"
      shift
      ;;
  esac
done

if [[ -z "$target" ]]; then
  usage
fi

# Resolve repo root from this script's location (works from any cwd).
script_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
src="$(cd "$script_dir/.." && pwd)"

if [[ "$target" != /* ]]; then
  echo "Target must be an absolute path (got: $target)" >&2
  exit 1
fi

if [[ "$target" == "$src" ]] || [[ "$target" == "$src/"* ]]; then
  echo "Refusing to sync into the source tree itself." >&2
  exit 1
fi

mkdir -p "$target"

# Prefer --info=progress2 (rsync 3.1+). Stock macOS ships 2.6.9 without it;
# Homebrew rsync and Linux support it. Fall back so the pack still works.
rsync_opts=(-a --delete
  --exclude node_modules
  --exclude .next
  --exclude .turbo
  --exclude .DS_Store
)
if rsync --info=help >/dev/null 2>&1; then
  rsync_opts+=(--info=progress2)
fi

if [[ "$dry_run" -eq 1 ]]; then
  rsync_opts+=(--dry-run -v)
  echo "Dry run: would sync"
  echo "  from: $src/"
  echo "  to:   $target/"
fi

echo "WARNING: .env.local is included in this copy if present. Do not share the card casually."

rsync "${rsync_opts[@]}" "$src/" "$target/"

if [[ "$dry_run" -eq 1 ]]; then
  echo "Dry run finished (no files written)."
else
  echo "Done. Synced to $target"
fi
