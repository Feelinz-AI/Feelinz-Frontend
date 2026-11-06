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
import { extractErrorMessage } from "@/lib/errorUtils";
import useUser from "@/hooks/useUser";
import { profileQueryKeys } from "@/server/actions/queryKeys";

export { profileQueryKeys };

export const useGetUserProfile = () => {
	return useQuery({
		queryKey: profileQueryKeys.userProfile(),
		queryFn: () => profileApi.getUserProfile(),
		select(data) {
			return data.data as UserType;
		},
	});
};

export const useGetThirdUserProfile = (userId: string) => {
	return useQuery({
		queryKey: profileQueryKeys.thirdUserProfile(userId),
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
	return useQuery<any, Error, any>({
		queryKey: profileQueryKeys.media.user(targetUserId),
		queryFn: () => {
			if (isOwnProfile) {
				return profileApi.getUserMedia();
			} else {
				return profileApi.getThirdUserMedia({
					user_id: targetUserId,
				});
			}
		},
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

	return useInfiniteQuery<
		any,
		Error,
		any,
		ReturnType<typeof profileQueryKeys.reactions.all>,
		number
	>({
		// queryKey: ["userReactions", targetUserId || (userInfo?.userId ?? "")],
		queryKey: profileQueryKeys.reactions.all(),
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
		enabled: !!userInfo?.userId,
	});
};

// MUTATIONS
export const useCreateMedia = () => {
	const queryClient = useQueryClient();

	return useMutation<AxiosResponse["data"], any, CreateMediaParams>({
		mutationFn: (params: CreateMediaParams) => profileApi.createMedia(params),
		onError: (error: any) => {
			const message = extractErrorMessage(error, "Failed to upload image");
			console.log("[Upload Media Error]", error);
			showToast("error", message);
		},
		onSuccess: (data) => {
			const message = data?.message || "Media uploaded successfully";
			showToast("success", message);
			queryClient.invalidateQueries({ queryKey: profileQueryKeys.media.all() });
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
				queryKey: profileQueryKeys.media.detail(variables.media_id),
			});
			queryClient.invalidateQueries({ queryKey: profileQueryKeys.media.all() });
			queryClient.invalidateQueries({
				queryKey: profileQueryKeys.userProfile(),
			});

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
			await queryClient.cancelQueries({
				queryKey: profileQueryKeys.media.all(),
			});
			const previousMedia = queryClient.getQueryData(
				profileQueryKeys.media.all(),
			);

			queryClient.setQueryData(profileQueryKeys.media.all(), (old: any) =>
				old?.filter((item: any) => item.id !== media_id),
			);

			return { previousMedia };
		},
		onError: (error: any, _variables, context) => {
			queryClient.setQueryData(
				profileQueryKeys.media.all(),
				(context as any)?.previousMedia,
			);
			const message = error?.message || "Failed to delete image";
			showToast("error", message);
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: profileQueryKeys.media.all() });
		},
	});
};

export const useMakeProfilePicture = () => {
	const queryClient = useQueryClient();

	return useMutation<AxiosResponse["data"], unknown, MakeProfileOrCoverParams>({
		mutationFn: async (params: MakeProfileOrCoverParams) =>
			profileApi.makeProfilePicture(params),
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: profileQueryKeys.userProfile(),
			});
			const message = "Image updated successfully";
			showToast("info", message);
		},
		onError: (error: any, variables) => {
			const fallback_message = `Failed to make ${
				variables.type === "avatar" ? "profile" : "cover image"
			} as ${
				variables.type === "cover_pic" ? "profile picture" : "cover image"
			}`;
			const message = extractErrorMessage(error, fallback_message);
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
			queryClient.invalidateQueries({
				queryKey: profileQueryKeys.reactions.all(),
			});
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
			queryClient.invalidateQueries({
				queryKey: profileQueryKeys.userProfile(),
			});
			queryClient.invalidateQueries({ queryKey: profileQueryKeys.media.all() });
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
			queryClient.invalidateQueries({
				queryKey: profileQueryKeys.userProfile(),
			});
		},
	});
};
