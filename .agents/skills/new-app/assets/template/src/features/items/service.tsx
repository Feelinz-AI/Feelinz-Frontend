import { ItemStatus } from "./index.d";

export function getItemStatusVariant(status: ItemStatus): "default" | "case" {
  return "default";
}

export function formatItemCategory(category: string): string {
  return category.replace("_", " ").toLowerCase();
}
