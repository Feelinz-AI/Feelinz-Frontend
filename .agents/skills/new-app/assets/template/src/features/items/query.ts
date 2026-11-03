import { buildQueryString, handleApiError } from "@/lib/api";
import API from "@/lib/axios";
import {
  CreateItemPayload,
  GetItemsQueryParams,
  ItemDetailsResponse,
  ItemsListResponse,
  UpdateItemPayload,
} from "./index.d";

export const itemQueryService = {
  getItemsList: async (
    params: GetItemsQueryParams = {}
  ): Promise<ItemsListResponse> => {
    try {
      const queryObj = buildQueryString(params, "object");
      const { data } = await API.get<ItemsListResponse>("/items", {
        params: queryObj,
      });
      return data;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  getItemDetails: async (id: string): Promise<ItemDetailsResponse> => {
    try {
      const { data } = await API.get<ItemDetailsResponse>(`/items/${id}`);
      return data;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  createItem: async (payload: CreateItemPayload): Promise<ItemDetailsResponse> => {
    try {
      const { data } = await API.post<ItemDetailsResponse>("/items", payload);
      return data;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  updateItem: async ({ id, ...payload }: UpdateItemPayload): Promise<ItemDetailsResponse> => {
    try {
      const { data } = await API.patch<ItemDetailsResponse>(`/items/${id}`, payload);
      return data;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  deleteItem: async (id: string): Promise<{ success: boolean }> => {
    try {
      const { data } = await API.delete<{ success: boolean }>(`/items/${id}`);
      return data;
    } catch (error) {
      throw handleApiError(error);
    }
  },
};
