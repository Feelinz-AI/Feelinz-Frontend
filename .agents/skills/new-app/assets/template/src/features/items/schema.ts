import { z } from "zod";

export const itemStatusSchema = z.enum(["active", "draft", "archived", "pending"]);

export const createItemSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(100),
  description: z.string().max(500).optional(),
  status: itemStatusSchema.default("draft"),
  category: z.string().min(1, "Category is required"),
  price: z.coerce.number().min(0, "Price must be non-negative"),
});

export const updateItemSchema = createItemSchema.partial().extend({
  id: z.string().min(1, "ID is required"),
});

export type CreateItemFormValues = z.infer<typeof createItemSchema>;
export type UpdateItemFormValues = z.infer<typeof updateItemSchema>;
