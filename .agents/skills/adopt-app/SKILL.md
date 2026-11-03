---
name: adopt-app
description: Bring an existing Next.js app onto nextjs-agent-kit — writes AGENTS.md, path-scoped rules in .claude/rules/, context/ workflow files, .kit.json baseline, and audits differences against the reference architecture. Use when an existing Next.js project wants to adopt the kit conventions and agent tooling.
---

# Adopt an existing app

Run from the existing Next.js app's root.

## 1. Preconditions
- `git status` must be clean.
- Ensure `package.json` exists.

## 2. Create Reference Scaffold
Scaffold a throwaway reference app to guide comparison:
```sh
ref="$(mktemp -d)/ref"
"<kit-dir>/skills/new-app/scripts/create-app.sh" --name <app_name> --title "<App Title>" --org com.company --dir "$ref" --skip-setup
```

## 3. Copy Agent Guidance
1. Copy `$ref/AGENTS.md` and customize with the app's build scripts and gate.
2. Copy `$ref/.claude/rules/` to `.claude/rules/`.
3. Copy `$ref/context/` to `context/`.
4. Merge `$ref/.claude/settings.json` into `.claude/settings.json`.

## 4. Record Baseline (.kit.json)
```sh
cp "$ref/.kit.json" .kit.json
jq --arg c "$(git -C "<kit-dir>" rev-parse HEAD)" \
   --argjson t "$("<kit-dir>/skills/new-app/scripts/toolchain.sh" .)" \
   '.kit_commit = $c | .adopted = true | .toolchain = $t' \
   .kit.json > .kit.json.tmp && mv .kit.json.tmp .kit.json
```

## 5. Audit Architecture Differences
Compare directory layout against reference:
- Does the app have in-memory auth token management?
- Are query keys unified in factories?
- Are search params synced to URL via `nuqs`?
- Are raw hex colors used in components?

Report findings and recommend incremental migration steps. Run `npm run typecheck`.
