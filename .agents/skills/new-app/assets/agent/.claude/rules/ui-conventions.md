---
paths:
  - "src/components/**"
  - "src/styles/**"
  - "src/app/**/_components/**"
---

# UI Conventions & Design Tokens

## Colors & Design Tokens (records-frontend standards)
- **Zero Raw Hex Colors in Components:** Never use inline hex colors like `#0e7c5b`, `#9b1f21`, `#dadada`.
- **Primary Palette:** Emerald shades (`bg-primary`, `text-primary`, `bg-emerald-50`, `bg-emerald-100`, `text-emerald-900`, `border-emerald-200`).
- **Semantic Status Colors:**
  - Success: `bg-success-bg text-success border-success/30`
  - Warning: `bg-warning-bg text-warning border-warning/30`
  - Error: `bg-error-bg text-error border-error/30`
  - Info: `bg-info-bg text-info border-info/30`
  - Purple / Elevated: `bg-purple-bg text-purple`
- **Surface & Borders:**
  - Card Background: `bg-white` (or `bg-card` in dark mode)
  - Card Border: `border-[0.6px] border-border`
  - Card Shadow: `shadow-2xs`
  - Card Radius: `rounded-2xl`

## Layout & Shared Primitives to Reach For
- **Cards / Containers:** `<Container>` (`src/components/ui/container.tsx`), never a bare `div` with ad-hoc border/shadow styling.
- **Buttons:** `<Button>` with `isLoading` and `showLoadingText` props; variants: `default`, `outline`, `outlineGray`, `secondary`, `ghost`, `destructive`, `link`.
- **Tables:** `<TableData>` (`src/components/atoms/table-data.tsx`) powered by TanStack Table, with built-in skeleton rows, expandable row details (`renderRowDetails`), and error/empty states.
- **Unified State Container:** `<StateContainer>` (`src/components/molecules/state-container.tsx`) handles `isLoading`, `isError`, and `isEmpty`.
- **Pagination:** `<PaginationComponent>` (`src/components/atoms/pagination-component.tsx`) with row-count dropdown, ellipsis page range, and prev/next buttons.
- **Dialogs & Drawers:** `<ModalLayout>` for centered dialogs; `<SideModalLayout>` for right-side drawer sheets.
- **Flex Utilities:** Use `@utility` classes from `globals.css`: `flex-row-center`, `flex-row-between`, `flex-row-start`, `flex-column-center`.
