#!/usr/bin/env bash
# Full site build, from any directory:
#   tools/build.sh            fx scenes → pages/CSS/JS/sitemap → CSP → search check
#   tools/build.sh --no-fx    skip the three.js build (reuses assets/fx as it is)
#   tools/build.sh --strict   pass --strict to the generator (missing link targets fail the build)
# Each step stops the build on failure. See README.md and tools/site/REDESIGN.md.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
SELF="$ROOT/tools/build.sh"
cd "$ROOT"

fx=1
site_args=()
for arg in "$@"; do
  case "$arg" in
    --no-fx) fx=0 ;;
    --strict) site_args+=("--strict") ;;
    -h|--help) sed -n '2,6p' "$SELF"; exit 0 ;;
    *) echo "tools/build.sh: unknown option $arg" >&2; exit 2 ;;
  esac
done

step() { printf '\n== %s\n' "$*"; }

# The fx build also provides esbuild for the client bundle.
if [ ! -d tools/fx/node_modules/esbuild ]; then
  step "Installing tools/fx dependencies (npm ci)"
  (cd tools/fx && npm ci --no-audit --no-fund)
fi

if [ "$fx" = 1 ]; then
  step "three.js scenes (tools/fx → assets/fx)"
  (cd tools/fx && npm run --silent build)
fi

step "Site (tools/site → pages, assets/site, sitemap.xml)"
node tools/site/build.mjs ${site_args[@]+"${site_args[@]}"}

step "Content Security Policy"
python3 .github/scripts/page_policy.py

step "Search check"
python3 .github/scripts/check_search.py
