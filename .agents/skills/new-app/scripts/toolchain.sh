#!/usr/bin/env bash
# Prints an app's .kit.json "toolchain" object, read from that app's own files.
# A value it cannot read is null: absent means unknown, never "the kit's".
set -euo pipefail

[ $# -eq 1 ] || { echo "Usage: toolchain.sh <app_dir>" >&2; exit 2; }
app="$(cd "$1" && pwd -P)"

j() { if [ -n "${1:-}" ]; then printf '"%s"' "$1"; else printf 'null'; fi; }

node_version=""
if command -v node >/dev/null 2>&1; then
  node_version="$(node -v | sed 's/^v//')"
fi

next_version=""
react_version=""
tailwind_version=""
if [ -f "$app/package.json" ]; then
  next_version="$(grep -oE '"next": "[^"]+"' "$app/package.json" | cut -d'"' -f4 | sed 's/[\^~]//' || true)"
  react_version="$(grep -oE '"react": "[^"]+"' "$app/package.json" | cut -d'"' -f4 | sed 's/[\^~]//' || true)"
  tailwind_version="$(grep -oE '"tailwindcss": "[^"]+"' "$app/package.json" | cut -d'"' -f4 | sed 's/[\^~]//' || true)"
fi

package_manager="npm"
if [ -f "$app/pnpm-lock.yaml" ]; then
  package_manager="pnpm"
elif [ -f "$app/yarn.lock" ]; then
  package_manager="yarn"
elif [ -f "$app/bun.lockb" ]; then
  package_manager="bun"
fi

has=""
add() { has="${has:+$has, }\"$1\""; }
if [ -f "$app/package.json" ]; then
  if grep -q '"eslint"' "$app/package.json"; then add eslint; fi
  if grep -q '"@tanstack/react-query"' "$app/package.json"; then add tanstack_query; fi
  if grep -q '"nuqs"' "$app/package.json"; then add nuqs; fi
  if grep -q '"tailwindcss"' "$app/package.json"; then add tailwind4; fi
fi
if [ -d "$app/.github/workflows" ]; then add ci; fi

printf '{\n    "node": %s,\n    "next": %s,\n    "react": %s,\n    "tailwind": %s,\n    "package_manager": %s,\n    "has": [%s]\n  }' \
  "$(j "$node_version")" "$(j "$next_version")" "$(j "$react_version")" "$(j "$tailwind_version")" "$(j "$package_manager")" "$has"
