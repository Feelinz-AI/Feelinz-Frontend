---
paths:
  - "src/**"
---

# Comments: As Short as the Reason Allows, Default to None

The bar is **zero comments**. A comment earns its place only when a reader who understands Next.js,
React 19, TypeScript, and this codebase would still get the line wrong.

## Hard Rules
- **One line wherever one will do.** Never write multi-line narrative comments in code.
- **Never restate what the code already says:** `// Submit form` above `handleSubmit()` is noise.
- **Views and components carry no comments:** Page JSX and view markup must be clean and self-explanatory.
- **Explain *why*, not *what*:** A non-obvious workaround, a backend envelope quirk, or a required fallback.
- **Lint directives:** `// eslint-disable-next-line` requires a one-line reason directly above.
