---
paths:
  - "src/features/*/schema.ts"
  - "src/components/modals/**"
  - "src/**/form-*.tsx"
---

# Forms & Validation

## Zod Schema as the Single Source of Truth
- Every form defines a Zod schema in `src/features/<feature>/schema.ts`.
- Infer form types directly from the schema:
  ```ts
  export const createItemSchema = z.object({
    name: z.string().min(1, "Name is required"),
    email: z.string().email("Invalid email").optional().or(z.literal("")),
    status: z.enum(["ACTIVE", "INACTIVE"]).default("ACTIVE"),
  });
  export type CreateItemFormValues = z.infer<typeof createItemSchema>;
  ```
- Never declare redundant TypeScript interfaces for form state.

## React Hook Form Integration
- Always use `useForm<CreateItemFormValues>({ resolver: zodResolver(createItemSchema) })`.
- Form inputs: use `<InputField>`, `<SearchField>`, `<SelectField>`, `<MultiSelectField>` from `src/components/atoms/fields.tsx`.
- Form heights in slide-out sheets: apply `className="sheet-form-height overflow-y-auto"` to maintain consistent scroll and footer action buttons.
- Submit buttons must set `disabled={isPending}` and `isLoading={isPending}`.
- Surface server validation errors via `showDetailedErrorToast(err.message)`.
