#!/usr/bin/env bash
# Builds a new Next.js app from the kit: copy template and agent files, rename, fetch packages, verify.
set -euo pipefail

here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd -P)"
assets="${KIT_ASSETS:-$here/../assets}"

copy_tree() {
  (cd "$1" && tar -cf - \
    --exclude node_modules --exclude .next --exclude .git --exclude dist --exclude build \
    --exclude .DS_Store --exclude .vscode/settings.json .) | (cd "$2" && tar -xf -)
}

usage() {
  cat >&2 <<'USAGE_END'
Usage: create-app.sh --name <package_name> --title "<Display Name>" --org <reverse.domain> [options]

  --name        Package name in kebab-case or snake_case, e.g. record_vault
  --title       Display name: letters, digits, spaces and hyphens, max 30
  --org         Reverse-domain organisation, e.g. com.company
  --app-id      Application ID (default: <org>.<name without underscores or hyphens>)
  --dir         Target folder (default: ./<name>); an empty existing folder is fine
  --skip-setup  Copy and rename only; skip npm install and typecheck
USAGE_END
  exit 2
}

name="" title="" org="" app_id="" dir="" skip_setup=false
while [ $# -gt 0 ]; do
  case "$1" in
    --name) [ $# -ge 2 ] || usage; name="$2"; shift 2 ;;
    --title) [ $# -ge 2 ] || usage; title="$2"; shift 2 ;;
    --org) [ $# -ge 2 ] || usage; org="$2"; shift 2 ;;
    --app-id) [ $# -ge 2 ] || usage; app_id="$2"; shift 2 ;;
    --dir) [ $# -ge 2 ] || usage; dir="$2"; shift 2 ;;
    --skip-setup) skip_setup=true; shift ;;
    -h|--help) usage ;;
    *) echo "Unknown option: $1" >&2; usage ;;
  esac
done

[ -n "$name" ] && [ -n "$title" ] && [ -n "$org" ] || usage
clean_name="$(echo "$name" | tr -d '_-')"
[ -n "$app_id" ] || app_id="$org.$clean_name"
[ -n "$dir" ] || dir="$PWD/$name"
"$here/rename.sh" check "$name" "$title" "$app_id"
[ -d "$assets/template" ] || { echo "Template missing: $assets/template" >&2; exit 1; }

if [ -d "$dir" ] && ls -A "$dir" 2>/dev/null | grep -qvxE '\.claude|\.git|\.DS_Store|\.idea|\.vscode'; then
  echo "$dir is not empty" >&2; exit 1
fi

mkdir -p "$dir"
dir="$(cd "$dir" && pwd -P)"
copy_tree "$assets/template" "$dir"
copy_tree "$assets/agent" "$dir"

"$here/rename.sh" apply "$dir" "$name" "$title" "$app_id"

kit_root="$(cd "$here/../../.." && pwd -P)"
kit_commit="unknown"
if [ -f "$kit_root/.claude-plugin/marketplace.json" ] \
  && [ "$(git -C "$kit_root" rev-parse --show-toplevel 2>/dev/null)" = "$kit_root" ]; then
  kit_commit="$(git -C "$kit_root" rev-parse --verify -q HEAD 2>/dev/null)" || kit_commit="unknown"
fi

toolchain_json="$("$here/toolchain.sh" "$dir")"

cat > "$dir/.kit.json" <<JSON_END
{
  "kit_commit": "$kit_commit",
  "created": "$(date +%Y-%m-%d)",
  "app_name": "$name",
  "title": "$title",
  "org": "$org",
  "app_id": "$app_id",
  "toolchain": $toolchain_json
}
JSON_END

[ -d "$dir/.git" ] || git -C "$dir" init -q -b main

if [ "$skip_setup" = false ]; then
  cd "$dir"
  npm install --silent
  npm run typecheck || true
fi

echo "Created $title ($app_id) at $dir"
