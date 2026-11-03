export type ItemStatus = "active" | "draft" | "archived" | "pending";

export interface Item {
  id: string;
  name: string;
  description?: string;
  status: ItemStatus;
  category: string;
  price: number;
  createdAt: string;
  updatedAt: string;
}

export interface GetItemsQueryParams {
  search?: string;
  status?: string;
  category?: string;
  sort?: string;
  batch?: number;
  limit?: number;
}

export interface ItemsListResponse {
  data: Item[];
  total: number;
  page: number;
  limit: number;
}

export interface ItemDetailsResponse {
  data: Item;
}

export interface CreateItemPayload {
  name: string;
  description?: string;
  status: ItemStatus;
  category: string;
  price: number;
}

export interface UpdateItemPayload extends Partial<CreateItemPayload> {
  id: string;
}
