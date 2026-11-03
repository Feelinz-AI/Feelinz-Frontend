---
name: sync-app
description: Pull upstream template, agent rule, and hook changes from nextjs-agent-kit into an adopted or scaffolded Next.js app, using the app's .kit.json recorded commit. Use when the user wants to update their app with the latest kit patterns, rules, or core library bugfixes.
---

# Sync an app with nextjs-agent-kit

Run from the app's root. The goal is to bring the app's agent rules, hooks, and base utilities up to date with the kit.

## 1. Preconditions
- `git status` must be clean.
- Ensure `.kit.json` exists in the app root. If absent, run `adopt-app` first.

## 2. Generate and Inspect Patch
Generate git patch of changes since the recorded `.kit.json` commit:
```sh
"<kit-dir>/skills/sync-app/scripts/kit-patch.sh" . > /tmp/kit-sync.patch
```

Inspect the diff:
```sh
git apply --check /tmp/kit-sync.patch
```

## 3. Apply Changes
Apply 3-way or selective patch:
```sh
git apply --3way /tmp/kit-sync.patch
```

Resolve any conflicts.

## 4. Update Recorded Baseline
Update `.kit.json` with the current kit commit:
```sh
jq --arg c "$(git -C "<kit-dir>" rev-parse HEAD)" '.kit_commit = $c' .kit.json > .kit.json.tmp && mv .kit.json.tmp .kit.json
```

## 5. Verify
Run:
```sh
npm run typecheck
npm test
```
