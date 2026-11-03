@AGENTS.md

## Claude Code
- Rules in `.claude/rules/` load automatically when you touch matching paths.
- The nextjs-kit plugin hooks guard lockfiles, format code on write, and check feature doc sync.
- The review agents run as `nextjs-kit:code-scanner`, `nextjs-kit:refactor-scanner`, and `nextjs-kit:ui-reviewer`.
