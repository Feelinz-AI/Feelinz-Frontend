"use client";

import React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import ModalLayout from "@/components/layouts/modal-layout";
import { Button } from "@/components/ui/button";
import { InputField, SelectField } from "@/components/atoms/fields";
import { createItemSchema, CreateItemFormValues } from "@/features/items/schema";
import { useCreateItemMutation } from "@/features/items/useQuery";

interface ItemFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ItemFormModal({ open, onOpenChange }: ItemFormModalProps) {
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<CreateItemFormValues>({
    resolver: zodResolver(createItemSchema),
    defaultValues: {
      name: "",
      description: "",
      category: "general",
      price: 0,
      status: "draft",
    },
  });

  const createMutation = useCreateItemMutation();

  const onSubmit = (values: CreateItemFormValues) => {
    createMutation.mutate(values, {
      onSuccess: () => {
        reset();
        onOpenChange(false);
      },
    });
  };

  return (
    <ModalLayout open={open} onOpenChange={onOpenChange}>
      <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4">
        <div>
          <h2 className="text-lg font-bold tracking-tight">Create New Item</h2>
          <p className="text-xs text-muted-foreground">Add details for the new record</p>
        </div>

        <div className="space-y-3">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-muted-foreground">Name</label>
            <InputField
              placeholder="Item name"
              {...register("name")}
              error={errors.name?.message}
              isFormField
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-muted-foreground">Category</label>
            <SelectField
              value={watch("category")}
              onValueChange={(val) => setValue("category", val)}
              options={[
                { label: "General", value: "general" },
                { label: "Electronics", value: "electronics" },
                { label: "Software", value: "software" },
              ]}
              isFormField
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-muted-foreground">Price</label>
            <InputField
              type="number"
              step="0.01"
              placeholder="0.00"
              {...register("price")}
              error={errors.price?.message}
              isFormField
            />
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button type="submit" disabled={createMutation.isPending}>
            {createMutation.isPending ? "Creating..." : "Create Item"}
          </Button>
        </div>
      </form>
    </ModalLayout>
  );
}

export default ItemFormModal;
