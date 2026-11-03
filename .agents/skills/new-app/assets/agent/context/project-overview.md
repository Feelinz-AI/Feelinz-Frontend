# Next.js Template App — Project Overview

> Modern Next.js application built with App Router, TanStack Query, Tailwind CSS v4, and shadcn/ui.

Fill this in once, then keep it updated. It holds core product context that an AI coding agent cannot derive from code alone.

## Product
Summary of what the application does, its core business entities, and target user personas.

## Primary Routes & Modules
| Route | Purpose | Layout |
|---|---|---|
| `/` | Authentication / Login | Auth minimal layout |
| `/dashboard` | Executive overview & KPIs | Dashboard with Sidenav |
| `/dashboard/items` | Primary resource management | Dashboard with Sidenav |

## Environments
| Environment | Frontend URL | API Base URL |
|---|---|---|
| Development | `http://localhost:3000` | Local or staging backend |
| Production | Hosted domain | Production backend |

## Critical Behaviors to Preserve
- In-memory auth token management with automatic 401 refresh token retry.
- All search/filter/sort parameters must sync with URL query params via `nuqs`.
- Strict design token usage: zero arbitrary hex colors in component files.
