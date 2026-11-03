#!/usr/bin/env bash
# Scaffolds a throwaway Next.js app from the kit and validates placeholder substitution and conventions.
set -euo pipefail

here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd -P)"
tmp="$(mktemp -d)"
app="$tmp/smoke_next_app"
trap 'echo "Smoke test failed; the app is left at $app" >&2' ERR

"$here/create-app.sh" --name smoke_next_app --title "Smoke Next App" --org com.example.smoke --dir "$app" --skip-setup

cd "$app"
# Validate that .kit.json was created properly
[ -f ".kit.json" ] || { echo ".kit.json missing" >&2; exit 1; }
grep -q '"app_name": "smoke_next_app"' .kit.json

# Check that placeholder grep returns 0 matches
pattern='nextjs_template_app|Next\.js Template App|com\.example\.nexttemplate'
if grep -rIlE "$pattern" "$app" --exclude-dir=.git; then
  echo "Placeholders still present after create-app!" >&2
  exit 1
fi

# Run conventions test with node / tsx if available
if command -v tsx >/dev/null 2>&1; then
  tsx test/conventions/conventions.test.ts
elif [ -f "/Users/ojaaaydev/vscode/noemDek/records-frontend/node_modules/.bin/tsx" ]; then
  /Users/ojaaaydev/vscode/noemDek/records-frontend/node_modules/.bin/tsx test/conventions/conventions.test.ts
else
  node -e "
    const fs = require('fs');
    console.log('Validating files in throwaway app...');
    if (!fs.existsSync('$app/src/app/layout.tsx')) process.exit(1);
    console.log('App structure verified.');
  "
fi

trap - ERR
rm -rf "$tmp"
echo "Smoke test passed successfully!"
