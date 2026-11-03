---
name: add-modal-sheet
description: Build an accessible dialog modal or side-drawer sheet in a nextjs-agent-kit app using ModalLayout or SideModalLayout with react-hook-form, Zod validation, and preventOutsideClick support. Use when adding create, edit, view-details, or filter modals and drawers.
---

# Add a modal or side-drawer sheet

Build modals using `ModalLayout` (centered dialog) or `SideModalLayout` (slide-over sheet).

## 1. Choose Layout
- **ModalLayout**: Use for focused forms, confirmations, or short forms (e.g. `ItemFormModal`).
- **SideModalLayout**: Use for large detail views, complex multi-step forms, or activity logs.

## 2. Structure the Modal Component
Colocate the modal in `_components/` under the feature or route folder:

```tsx
"use client";

import React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import ModalLayout from "@/components/layouts/modal-layout";
import { Button } from "@/components/ui/button";
import { InputField } from "@/components/atoms/fields";
import { createItemSchema, CreateItemFormValues } from "@/features/items/schema";
import { useCreateItemMutation } from "@/features/items/useQuery";

interface ItemModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ItemModal({ open, onOpenChange }: ItemModalProps) {
  const { register, handleSubmit, reset, formState: { errors } } = useForm<CreateItemFormValues>({
    resolver: zodResolver(createItemSchema),
  });

  const mutation = useCreateItemMutation();

  const onSubmit = (values: CreateItemFormValues) => {
    mutation.mutate(values, {
      onSuccess: () => {
        reset();
        onOpenChange(false);
      },
    });
  };

  return (
    <ModalLayout open={open} onOpenChange={onOpenChange} preventOutsideClick>
      <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4">
        <h2 className="text-lg font-bold">New Record</h2>
        <InputField {...register("name")} error={errors.name?.message} isFormField />
        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button type="submit" disabled={mutation.isPending}>Save</Button>
        </div>
      </form>
    </ModalLayout>
  );
}
```

## 3. Verify
Verify form submission, error messages, and escape/outside click prevention.
