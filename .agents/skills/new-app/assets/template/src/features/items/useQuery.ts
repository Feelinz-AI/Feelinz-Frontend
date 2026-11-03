import { showDetailedErrorToast, showToast } from "@/lib/utils";
import {
  useMutation,
  useQuery,
  useQueryClient,
  UseQueryOptions,
} from "@tanstack/react-query";
import {
  CreateItemPayload,
  GetItemsQueryParams,
  ItemDetailsResponse,
  ItemsListResponse,
  UpdateItemPayload,
} from "./index.d";
import { itemQueryService } from "./query";

export const itemQueryKeys = {
  all: ["items"] as const,
  lists: () => [...itemQueryKeys.all, "list"] as const,
  list: (params: GetItemsQueryParams) =>
    [...itemQueryKeys.lists(), params] as const,
  details: () => [...itemQueryKeys.all, "detail"] as const,
  detail: (id: string) => [...itemQueryKeys.details(), id] as const,
};

export function useGetItemsListQuery(
  params: GetItemsQueryParams = {},
  options?: Omit<UseQueryOptions<ItemsListResponse, Error>, "queryKey" | "queryFn">
) {
  return useQuery({
    queryKey: itemQueryKeys.list(params),
    queryFn: () => itemQueryService.getItemsList(params),
    ...options,
  });
}

export function useGetItemDetailsQuery(
  id: string,
  options?: Omit<UseQueryOptions<ItemDetailsResponse, Error>, "queryKey" | "queryFn">
) {
  return useQuery({
    queryKey: itemQueryKeys.detail(id),
    queryFn: () => itemQueryService.getItemDetails(id),
    enabled: Boolean(id),
    ...options,
  });
}

export function useCreateItemMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateItemPayload) => itemQueryService.createItem(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: itemQueryKeys.lists() });
      showToast("Item created successfully", "success");
    },
    onError: (error) => {
      showDetailedErrorToast(error, "Failed to create item");
    },
  });
}

export function useUpdateItemMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdateItemPayload) => itemQueryService.updateItem(payload),
    onSuccess: (res, vars) => {
      queryClient.invalidateQueries({ queryKey: itemQueryKeys.lists() });
      queryClient.invalidateQueries({ queryKey: itemQueryKeys.detail(vars.id) });
      showToast("Item updated successfully", "success");
    },
    onError: (error) => {
      showDetailedErrorToast(error, "Failed to update item");
    },
  });
}

export function useDeleteItemMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => itemQueryService.deleteItem(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: itemQueryKeys.lists() });
      showToast("Item deleted", "success");
    },
    onError: (error) => {
      showDetailedErrorToast(error, "Failed to delete item");
    },
  });
}
