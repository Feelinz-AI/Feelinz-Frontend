---
name: new-app
description: Create a new Next.js app from onaya7's nextjs-agent-kit — Next.js 16 App Router, React 19, Tailwind CSS v4 design tokens, TanStack Query v5 + Axios data layer with in-memory auth and token refresh, nuqs URL state, accessible UI primitives, AGENTS.md, path-scoped rules and Claude Code settings. Use when the user wants to start, create, scaffold or set up a new Next.js frontend app or project.
---

# Create a new app

## 1. Settle the names, asking once
Propose values from what the user already said, then confirm all of them in one message:

| Value | Rule | Example |
|---|---|---|
| App name (package.json) | kebab-case or snake_case | `record_vault` |
| Display name | Letters, digits, spaces and hyphens; max 30 | `Record Vault` |
| Organisation | Reverse domain | `com.company` |
| Application ID | Default `<org>.<name without underscores or hyphens>`; lowercase dot-separated segments | `com.company.recordvault` |
| Folder | Default `./<app name>`; use the current folder if it's empty | `~/web-projects/record_vault` |

## 2. Check prerequisites
`node` (v20+), `npm`, `git`, and `jq` must be on `PATH`.

## 3. Create it
`<skill-dir>` is the folder containing this SKILL.md. In Claude Code it's `${CLAUDE_SKILL_DIR}`.

```sh
"<skill-dir>/scripts/create-app.sh" --name record_vault --title "Record Vault" --org com.company \
  --dir ~/web-projects/record_vault
```

The script:
1. Copies the base app and agent files.
2. Replaces the template's placeholder names (`nextjs_template_app`, `Next.js Template App`, `com.example.nexttemplate`).
3. Writes `.kit.json` with detected toolchain capabilities.
4. Initializes git on `main`.
5. Runs `npm install` and `npm run typecheck`.

It refuses a folder that isn't empty.

## 4. Verify
In the new app:

```sh
npm run typecheck
npm test
```

Both must pass before you report success. A failure in a fresh app is a kit bug. Fix it in the app so the user isn't blocked, tell them, and suggest the `update-kit` skill to fix the template.

## 5. Hand over
Tell the user what they got:
- A running Next.js 16 App Router enterprise base app with dashboard layout, data tables, modals, and nuqs URL state.
- Tailwind v4 design tokens with theme variables in `src/styles/globals.css`.
- In-memory Axios auth client with automatic 401 token refresh queue.
- `AGENTS.md` for every agent, `CLAUDE.md`, `.claude/rules/`, `.claude/settings.json`, and `.kit.json`.

Then list what's left for them:
1. Fill in `.env.development` and `.env.production` (see `.env.example`).
2. Customize the palette in `src/styles/globals.css` if desired.
3. Fill in `context/project-overview.md` with product details and API endpoints. The `feature` skill reads it on every task.
4. Ask whether to make the first commit. Don't commit unasked.

## Template reference, for kit maintainers

| Path next to this file | Contents |
|---|---|
| `assets/template/` | The base app, a normal compilable Next.js app using the placeholders below |
| `assets/agent/` | `AGENTS.md`, `CLAUDE.md`, `.claude/rules/`, `.claude/settings.json` and the `context/` workflow files for the new app |
| `scripts/` | `create-app.sh`, `rename.sh`, `toolchain.sh` and `smoke-test.sh` |

`scripts/rename.sh` replaces these placeholders:

| Placeholder | Becomes |
|---|---|
| `nextjs_template_app` | package.json name |
| `Next.js Template App` | Display title |
| `com.example.nexttemplate` | Application ID |
| `com/example/nexttemplate` | Application path |
