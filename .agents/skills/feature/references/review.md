# review

1. Run `git diff main...HEAD` (or uncommitted diff if on main).
2. Check against the three scanners:
   - **code-scanner**: types, unused imports, zero raw hex, query key factories used, form schemas inferred, Suspense wrapping.
   - **refactor-scanner**: duplicate API methods, dead code, logic in components that belongs in services.
   - **ui-reviewer**: state container usage, table skeletons, error retry, empty states, accessible labels.
3. Check against `context/current-feature.md` goals.
4. Report findings grouped by severity (blocking errors vs suggestions).
