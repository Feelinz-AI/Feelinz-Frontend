import {
	InfiniteData,
	useInfiniteQuery,
	useMutation,
	useQueryClient,
} from "@tanstack/react-query";
import { showToast } from "@/lib/utils";
import { notificationsApi } from ".";
import { extractErrorMessage } from "@/lib/errorUtils";
import { notificationsQueryKeys } from "@/server/actions/queryKeys";

export const useGetAllNotifications = () => {
	return useInfiniteQuery<
		GetAllNotificationsResponse,
		Error,
		InfiniteData<GetAllNotificationsResponse, number>,
		ReturnType<typeof notificationsQueryKeys.infinite>,
		number
	>({
		queryKey: notificationsQueryKeys.infinite(),
		queryFn: ({ pageParam = 1 }) =>
			notificationsApi.getAllNotifications({
				page: pageParam,
			}),
		getNextPageParam: (lastPage) => {
			const currentPage = lastPage?.data?.current_page;
			const lastPageNumber = lastPage?.data?.last_page;

			if (currentPage < lastPageNumber) {
				return currentPage + 1;
			}
			return undefined;
		},
		getPreviousPageParam: (firstPage) => {
			const currentPage = firstPage?.data?.current_page;
			if (currentPage > 1) {
				// Prevent going below page 1
				return currentPage - 1;
			}
			return undefined;
		},
		initialPageParam: 1,
	});
};

export const useMarkNotificationAsRead = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (id: string) => notificationsApi.markNotificationAsRead(id),
		onMutate: async (id: string) => {
			await queryClient.cancelQueries({
				queryKey: notificationsQueryKeys.infinite(),
			});

			const previousData = queryClient.getQueryData<
				InfiniteData<GetAllNotificationsResponse, number>
			>(notificationsQueryKeys.infinite());

			const now = new Date().toISOString();
			queryClient.setQueryData<
				InfiniteData<GetAllNotificationsResponse, number>
			>(notificationsQueryKeys.infinite(), (old) => {
				if (!old) return old;
				return {
					...old,
					pages: old.pages.map((page) => ({
						...page,
						notifications: page.notifications?.map((n) =>
							n.id === id ? { ...n, read_at: n.read_at || now } : n,
						),
					})),
				};
			});

			return { previousData };
		},
		onError: (error, _id, context) => {
			if (context?.previousData) {
				queryClient.setQueryData(
					notificationsQueryKeys.infinite(),
					context.previousData,
				);
			}
			const message = extractErrorMessage(
				error,
				"Failed to mark notification as read",
			);
			showToast("error", message);
		},
		onSettled: () => {
			queryClient.invalidateQueries({
				queryKey: notificationsQueryKeys.all(),
			});
			queryClient.invalidateQueries({
				queryKey: notificationsQueryKeys.infinite(),
			});
		},
	});
};

export const useMarkAllNotificationsAsRead = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (data: { notification_ids: (string | number)[] }) =>
			notificationsApi.markAsReadAll(data),
		onMutate: async ({ notification_ids }) => {
			await queryClient.cancelQueries({
				queryKey: notificationsQueryKeys.infinite(),
			});

			const previousData = queryClient.getQueryData<
				InfiniteData<GetAllNotificationsResponse, number>
			>(notificationsQueryKeys.infinite());

			const idSet = new Set(notification_ids.map(String));
			const now = new Date().toISOString();
			queryClient.setQueryData<
				InfiniteData<GetAllNotificationsResponse, number>
			>(notificationsQueryKeys.infinite(), (old) => {
				if (!old) return old;
				return {
					...old,
					pages: old.pages.map((page) => ({
						...page,
						notifications: page.notifications?.map((n) =>
							idSet.has(String(n.id)) ? { ...n, read_at: n.read_at || now } : n,
						),
					})),
				};
			});

			return { previousData };
		},
		onError: (error, _variables, context) => {
			if (context?.previousData) {
				queryClient.setQueryData(
					notificationsQueryKeys.infinite(),
					context.previousData,
				);
			}
			const message = extractErrorMessage(
				error,
				"Failed to mark all notifications as read",
			);
			showToast("error", message);
		},
		onSuccess: () => {
			showToast("success", "All notifications marked as read");
		},
		onSettled: () => {
			queryClient.invalidateQueries({
				queryKey: notificationsQueryKeys.all(),
			});
			queryClient.invalidateQueries({
				queryKey: notificationsQueryKeys.infinite(),
			});
		},
	});
};
