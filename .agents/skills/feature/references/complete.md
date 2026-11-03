# complete

1. Verify gate passes:
   ```sh
   npm run typecheck
   npm test
   ```
2. Verify feature documentation exists at `docs/features/<feature>.md`.
3. Update `context/current-feature.md`:
   - Append completed feature to `## History` with date, summary, and spec link.
   - Reset `# Current Feature` (remove name).
   - Set `## Status` → `Complete`.
   - Clear `## Goals` and `## Spec`.
4. Ask user before committing or opening pull request.
