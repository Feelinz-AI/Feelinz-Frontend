# AI Interaction Guidelines

## Communication
- Be concise and direct.
- Explain non-obvious design or architectural decisions briefly.
- Ask before large refactors or modifications to shared layouts/components.
- Never add features or unrequested dependencies the spec does not ask for.
- Never delete existing files without explicit user approval.

## Workflow
Every feature or fix follows these steps. The `feature` skill coordinates them:
1. **Document**: Write the spec in `context/features/` or `context/fixes/`, then load it into `context/current-feature.md`.
2. **Branch**: Create `feat/<name>`, `fix/<name>`, or `chore/<name>` off `main`.
3. **Implement**: One phase of the spec at a time. Report progress and wait for confirmation.
4. **Test**: Run `npm run lint` and `npx tsc --noEmit` and check the browser UI.
5. **Iterate**: Adjust until the phase requirements are fulfilled.
6. **Hand off**: If ending mid-feature, summarize progress and next steps in the spec before stopping.
7. **Commit**: Only when asked, using Conventional Commits (`feat:`, `fix:`, `chore:`, `docs:`, `refactor:`, `test:`).
8. **Record**: Mark complete in `context/current-feature.md` and append to History.

## When Stuck
- If something fails after 2–3 attempts, stop and explain the exact failure and alternatives.
- Do not make random changes to unrelated files.
- Clarify ambiguous API contracts or designs early.
