---
name: research
description: Conduct structured technical research in a nextjs-agent-kit app — investigates libraries, API integrations, architecture choices, or browser capabilities, producing a markdown report in context/research/<topic>.md. Use when the user asks to research, explore, or evaluate technical options.
---

# Research

Run from the app's root. Document technical discoveries in a standard format.

## 1. Create Research File
Write the report to `context/research/<topic-kebab-case>.md`.

## 2. Structure
Use these standard sections:
- `# Research: <Topic>`
- `## Problem Statement`: What problem are we solving?
- `## Context & Constraints`: App architecture, React 19 / Next.js 16 compatibility, bundle size impact.
- `## Evaluated Options`:
  - Comparison table (Pros, Cons, Maintenance status, License).
- `## Recommendation`: Clear recommendation with rationale.
- `## Prototype / Code Example`: Working code snippet showing integration with our stack.

## 3. Review with User
Present findings and ask for user approval before beginning implementation.
