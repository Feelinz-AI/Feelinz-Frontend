# load

1. Read the argument after `load`:
   - **One word or a path**: find `context/features/<name>.md` or `context/fixes/<name>.md`. If neither exists, say so and stop.
   - **Several words**: treat as a description. Write a spec at `context/features/<kebab-name>.md` (or `context/fixes/` for a bug) following [spec-template.md](spec-template.md). Verify paths and imports against active code.
   - **Nothing**: stop with "load needs a spec name or description".
2. If `context/current-feature.md` already has a feature `In Progress`, ask before replacing it.
3. Update `context/current-feature.md`:
   - `# Current Feature: <Name>`
   - `## Status` → `Not Started`
   - `## Spec` → path to spec
   - `## Goals` → spec goals as bullets
   - `## Notes` → constraints carried forward
4. Show goals and phases, and ask any open question blocking Phase A.
