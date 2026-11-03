---
name: update-kit
description: Extract an architectural improvement, reusable atom/molecule/layout component, hook, or rule from a Next.js app back into nextjs-agent-kit. Use when you have perfected a pattern in an app and want all future apps to inherit it.
---

# Update the kit

Run from a git clone of `nextjs-agent-kit`.

## 1. Locate the Kit
Locate the `nextjs-agent-kit` repository.
Ensure `git status` is clean.

## 2. Generalize the Improvement
- Strip all app-specific branding, copy, endpoints, and credentials.
- Use the kit's placeholders:
  - `nextjs_template_app`
  - `Next.js Template App`
  - `com.example.nexttemplate`
- If adding a component, place it in `skills/new-app/assets/template/src/components/atoms/` (or molecules/layouts/ui) and ensure it has zero raw hex colors.
- If adding a rule, add it under `skills/new-app/assets/agent/.claude/rules/` and reference it in `AGENTS.md`.

## 3. Validate
Run the kit test suite:
```sh
bash -n scripts/*.sh skills/*/scripts/*.sh
for t in tests/*.test.sh; do "$t" || exit 1; done
skills/new-app/scripts/smoke-test.sh
```

## 4. Commit
Commit with conventional commit message (`feat(template): add ...`).
Push only after user approval.
