# <Feature Name>

## Status
Not Started | In Progress | Complete

## Context
Background, motivation, and references to related features or designs.

## Goals
- [ ] Goal 1
- [ ] Goal 2

## Non-Goals
Explicitly out-of-scope items.

## Architecture & Implementation Plan
### Phase A: Data Layer & Schemas
- Types in `src/features/<feature>/index.d.ts`
- Zod schemas in `src/features/<feature>/schema.ts`
- API client methods in `src/features/<feature>/query.ts`
- TanStack Query hooks and key factory in `src/features/<feature>/useQuery.ts`

### Phase B: UI Components & Views
- Table / Grid / Form components
- Route segments in `src/app/dashboard/<feature>/`

### Phase C: Verification & Documentation
- Types, lint, conventions test passing
- Feature documentation at `docs/features/<feature>.md`

## Open Questions
- Unresolved design or product decisions
