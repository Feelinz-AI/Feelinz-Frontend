import {
	keepPreviousData,
	useInfiniteQuery,
	useMutation,
	useQuery,
	useQueryClient,
} from "@tanstack/react-query";
import { profileApi } from ".";
import { showToast } from "@/lib/utils";
import { AxiosResponse } from "axios";
import useUser from "@/hooks/useUser";
import { extractErrorMessage } from "@/lib/errorUtils";

export const useGetUserProfile = () => {
	return useQuery({
		queryKey: ["userProfile"],
		queryFn: () => profileApi.getUserProfile(),
		select(data) {
			return data.data as UserType;
		},
	});
};

export const useGetThirdUserProfile = (userId: string) => {
	return useQuery({
		queryKey: ["thirdUserProfile", userId],
		queryFn: () => profileApi.getThirdUserProfile({ user_id: userId }),
		select(data) {
			return data.data as UserType;
		},
		enabled: !!userId,
	});
};

export const useGetUserMedia = (targetUserId: string) => {
	const { userInfo } = useUser();
	const isOwnProfile = !targetUserId || targetUserId === userInfo?.userId;

	if (targetUserId && !isOwnProfile && !targetUserId.trim()) {
		throw new Error("Invalid user ID provided");
	}
	return useInfiniteQuery<
		any,
		Error,
		any,
		["userMedia", "infinite", string],
		number
	>({
		queryKey: ["userMedia", "infinite", targetUserId],
		queryFn: ({ pageParam = 1 }) => {
			if (isOwnProfile) {
				return profileApi.getUserMedia({
					page: pageParam as number,
				});
			} else {
				return profileApi.getThirdUserMedia({
					user_id: targetUserId,
					page: pageParam as number,
				});
			}
		},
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
		refetchOnWindowFocus: false,
		retry: 2, // Retry failed requests twice
		enabled: !!userInfo?.userId,
	});
};

export const useGetUserReactions = (targetUserId?: string) => {
	const { userInfo } = useUser();
	const isOwnProfile = !targetUserId || targetUserId === userInfo?.userId;

	if (targetUserId && !isOwnProfile && !targetUserId.trim()) {
		throw new Error("Invalid user ID provided");
	}

	return useInfiniteQuery<any, Error, any, ["userReactions"], number>({
		// queryKey: ["userReactions", targetUserId || (userInfo?.userId ?? "")],
		queryKey: ["userReactions"],
		queryFn: ({ pageParam = 1 }) => {
			if (isOwnProfile) {
				return profileApi.getUserReactions({ page: pageParam as number });
			} else {
				return profileApi.getUserReactionsById({
					user_id: targetUserId,
					page: pageParam as number,
				});
			}
		},
		getNextPageParam: (lastPage: PaginatedResponse) => {
			const currentPage = lastPage?.data?.current_page;
			const lastPageNumber = lastPage?.data?.last_page;

			return currentPage < lastPageNumber ? currentPage + 1 : undefined;
		},
		getPreviousPageParam: (firstPage: PaginatedResponse) => {
			const currentPage = firstPage?.data?.current_page;
			return currentPage > 1 ? currentPage - 1 : undefined;
		},
		initialPageParam: 1,
		placeholderData: keepPreviousData,
		refetchOnWindowFocus: false,
		enabled: !!userInfo?.userId,
	});
};

// MUTATIONS
export const useCreateMedia = () => {
	const queryClient = useQueryClient();

	return useMutation<AxiosResponse["data"], any, CreateMediaParams>({
		mutationFn: (params: CreateMediaParams) => profileApi.createMedia(params),
		onError: (error: any) => {
			console.error("[Create Media Error]", error);
			const message = error?.message || "Failed to upload image";
			showToast("error", message);
		},
		onSuccess: (data) => {
			console.log("[Create Media data]", data);
			const message = data?.message || "Media uploaded successfully";
			showToast("success", message);
			queryClient.invalidateQueries({ queryKey: ["userMedia"] });
		},
	});
};

export const useUpdateMedia = () => {
	const queryClient = useQueryClient();

	return useMutation<
		AxiosResponse["data"],
		unknown,
		CreateMediaParams & { media_id: string }
	>({
		mutationFn: async (params: CreateMediaParams & { media_id: string }) =>
			profileApi.updateMedia(params),
		onSuccess: (data, variables) => {
			queryClient.invalidateQueries({
				queryKey: ["userMedia", variables.media_id],
			});
			queryClient.invalidateQueries({ queryKey: ["userMedia"] });
			queryClient.invalidateQueries({ queryKey: ["userProfile"] });

			console.log("[Update Media data]", data);
			const message = data?.message || "Media updated successfully";
			showToast("success", message);
		},
		onError: (error: any) => {
			console.error("[Update Media Error]", error);

			const message = error?.message || "Failed to update image";
			showToast("error", message);
		},
	});
};

export const useDeleteMedia = () => {
	const queryClient = useQueryClient();

	return useMutation<AxiosResponse["data"], unknown, { media_id: string }>({
		mutationFn: async ({ media_id }: { media_id: string }) =>
			profileApi.deleteMedia({ media_id }),
		onMutate: async ({ media_id }) => {
			// Optimistic update: cancel queries and remove from cache
			await queryClient.cancelQueries({ queryKey: ["userMedia"] });
			const previousMedia = queryClient.getQueryData(["userMedia"]);

			queryClient.setQueryData(["userMedia"], (old: any) =>
				old?.filter((item: any) => item.id !== media_id)
			);

			return { previousMedia };
		},
		onError: (error: any, _variables, context) => {
			queryClient.setQueryData(["userMedia"], (context as any)?.previousMedia);
			const message = error?.message || "Failed to delete image";
			showToast("error", message);
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["userMedia"] });
		},
	});
};

export const useMakeProfilePicture = () => {
	const queryClient = useQueryClient();

	return useMutation<AxiosResponse["data"], unknown, { media_id: string }>({
		mutationFn: async (params: { media_id: string }) =>
			profileApi.makeProfilePicture(params),
		onSuccess: (data) => {
			queryClient.invalidateQueries({ queryKey: ["userProfile"] });
			const message = data?.message || "Profile image updated successfully";
			showToast("info", message);
		},
		onError: (error: any) => {
			console.error("[Make as Profile Picture Error]", error);
			const message = extractErrorMessage(error, "Failed to update image");
			showToast("error", message);
		},
	});
};

export const useMakeReactionInvisible = () => {
	const queryClient = useQueryClient();

	return useMutation<AxiosResponse["data"], unknown, { reaction_id: string }>({
		mutationFn: async (params: { reaction_id: string }) =>
			profileApi.makeReactionInvisible(params),
		onSuccess: (data) => {
			queryClient.invalidateQueries({ queryKey: ["userReactions"] });
			const message = data?.message || "Reaction updated successfully";
			showToast("info", message);
		},
		onError: (error: any) => {
			const message = error?.message || "Failed to update reaction";
			showToast("error", message);
		},
	});
};

export const useUploadImage = () => {
	const queryClient = useQueryClient();

	return useMutation<AxiosResponse["data"], any, CreateMediaParams>({
		mutationFn: (params: CreateMediaParams) => profileApi.uploadImage(params),
		onError: (error: any) => {
			console.error("[Upload Media Error]", error);
			const message = extractErrorMessage(error, "Failed to upload image");
			showToast("error", message);
		},
		onSuccess: (data) => {
			const message = data?.message || "Media uploaded successfully";
			showToast("success", message);
			queryClient.invalidateQueries({ queryKey: ["userProfile"] });
			queryClient.invalidateQueries({ queryKey: ["userMedia"] });
		},
	});
};

export const useUpdateUserInfo = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (data: Partial<UpdateAllUserProfileParams>) =>
			profileApi.updateUserProfileInfo(data),
		onError: (error: any) => {
			const message = extractErrorMessage(error, "Something went wrong");
			showToast("error", message);
		},
		onSuccess: (data) => {
			console.log("[Update Info data]", data);
			const message = data?.message || "Profile updated successfully";
			showToast("success", message);
			queryClient.invalidateQueries({ queryKey: ["userProfile"] });
		},
	});
};
