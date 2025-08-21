import {
	useInfiniteQuery,
	useMutation,
	useQuery,
	useQueryClient,
} from "@tanstack/react-query";
import { showToast } from "@/lib/utils";
import { utilsApi } from ".";
import { extractErrorMessage } from "@/lib/errorUtils";

export const useGetAllBookmarks = () => {
	return useInfiniteQuery<any, Error, any>({
		queryKey: ["userBookmarks", "infinite"],
		queryFn: ({ pageParam = 1 }) =>
			utilsApi.getAllBookmarks({
				page: pageParam as number,
			}),
		getNextPageParam: (lastPage: PaginatedResponse) => {
			const currentPage = lastPage?.data?.current_page;
			const lastPageNumber = lastPage?.data?.last_page;

			if (currentPage < lastPageNumber) {
				return currentPage + 1;
			}
			return undefined;
		},
		getPreviousPageParam: (firstPage: PaginatedResponse) => {
			const currentPage = firstPage?.data?.current_page;
			if (currentPage > 1) {
				// Prevent going below page 1
				return currentPage - 1;
			}
			return undefined;
		},
		initialPageParam: 1,
		// placeholderData: keepPreviousData, // Maintain previous data while fetching new pages
		refetchOnWindowFocus: false,
		staleTime: 5 * 60 * 1000, // Cache for 5 minutes
		retry: 2, // Retry failed requests twice
	});
};

export const useGetAllNotifications = () => {
	return useInfiniteQuery<any, Error, any>({
		queryKey: ["userNotifications", "infinite"],
		queryFn: ({ pageParam = 1 }) =>
			utilsApi.getAllNotifications({
				page: pageParam as number,
			}),
		getNextPageParam: (lastPage: PaginatedResponse) => {
			const currentPage = lastPage?.data?.current_page;
			const lastPageNumber = lastPage?.data?.last_page;

			if (currentPage < lastPageNumber) {
				return currentPage + 1;
			}
			return undefined;
		},
		getPreviousPageParam: (firstPage: PaginatedResponse) => {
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

export const useGetUserPreference = () => {
	return useQuery({
		queryKey: ["userPreference"],
		queryFn: () => utilsApi.getUserPreference(),
		select: (data) => {
			return data.data as UserPreferenceType;
		},
		retry: 1,
	});
};

export const useGetUserSubscription = () => {
	return useQuery({
		queryKey: ["userSubscription"],
		queryFn: () => utilsApi.getUserSubscription(),
		select: (data) => {
			return data?.data as {
				subscription: UserSubscriptionPlanType;
				freemium: boolean;
			};
		},
		retry: 1,
	});
};

export const useGetAllPlans = () => {
	return useQuery({
		queryKey: ["allPlans"],
		queryFn: () => utilsApi.getAllPlans(),

		select: (data) => {
			return data?.data as UserSubscriptionPlanType[];
		},
		retry: 1,
	});
};

// MUTATIONS __________________________________________________________________________________________________
export const useMutateUserPreference = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (
			params: CreatePreferenceParams & { type: "create" | "update" }
		) => utilsApi.mutateUserPreference(params),
		onError: (error: any) => {
			console.error("[Mutate User Preference Error]", error);
			const message = error?.message || "Failed to update user preferences";
			showToast("error", message);
		},
		onSuccess: (data) => {
			queryClient.invalidateQueries({ queryKey: ["userPreference"] });

			const message = data?.message || "Preferences updated successfully";
			showToast("success", message);
		},
	});
};

export const useChangePassword = () => {
	return useMutation({
		mutationFn: (data: ChangePasswordParams) => utilsApi.changePassword(data),
		onError: (error: any) => {
			console.error("[Change Password Error]", error);
			const message = extractErrorMessage(error, "Failed to change password");
			showToast("error", message);
		},
		onSuccess: (data) => {
			console.log("[Change Password Data]", data);
			const message = data?.message || "Password changed successfully";
			showToast("success", message);
		},
	});
};
