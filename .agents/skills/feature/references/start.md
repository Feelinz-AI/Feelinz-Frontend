# start

1. Read `context/current-feature.md` and its spec. If Goals are empty, stop with "run `feature load` first".
2. **First start** (Status `Not Started`):
   - `git status` must be clean; if not, ask the user to commit or stash.
   - Create and check out branch `feat/<name>` or `fix/<name>` from `main`.
   - Set Status to `In Progress`.
3. **Resume** (Status `In Progress`): stay on current branch. Pick up the first unfinished phase.
4. Before writing code, read the app's `AGENTS.md` and the `.claude/rules/` file for every path you touch.
5. Build that one phase. Run the gate: `npm run typecheck && npm test`.
6. Report progress, gate results, decisions made, and open questions. Wait for the user's go before next phase.
