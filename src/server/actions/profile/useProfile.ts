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

export const useGetUserProfile = () => {
	return useQuery({
		queryKey: ["userProfile"],
		queryFn: () => profileApi.getUserProfile(),
		select(data) {
			return data.data as UserProfileType;
		},
	});
};

export const useGetUserReactions = () => {
	return useInfiniteQuery<
		any,
		Error,
		any,
		["userReactions", "infinite"],
		number
	>({
		queryKey: ["userReactions", "infinite"],
		queryFn: ({ pageParam = 1 }) =>
			profileApi.getUserReactions({ page: pageParam as number }),
		getNextPageParam: (lastPage: PaginatedResponse) => {
			const currentPage = lastPage.data.current_page;
			const lastPageNumber = lastPage.data.last_page;

			if (currentPage < lastPageNumber) {
				return currentPage + 1;
			}
			return undefined;
		},
		getPreviousPageParam: (firstPage: PaginatedResponse) => {
			const currentPage = firstPage.data.current_page;
			if (currentPage > 1) {
				// Prevent going below page 1
				return currentPage - 1;
			}
			return undefined;
		},
		initialPageParam: 1,
		placeholderData: keepPreviousData, // Maintain previous data while fetching new pages
		refetchOnWindowFocus: false,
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

export const useUploadImage = () => {
	const queryClient = useQueryClient();

	return useMutation<AxiosResponse["data"], any, CreateMediaParams>({
		mutationFn: (params: CreateMediaParams) => profileApi.uploadImage(params),
		onError: (error: any) => {
			console.error("[Upload Media Error]", error);
			const message = error?.message || "Failed to upload image";
			showToast("error", message);
		},
		onSuccess: (data) => {
			console.log("[Upload Media data]", data);
			const message = data?.message || "Media uploaded successfully";
			showToast("success", message);
			queryClient.invalidateQueries({ queryKey: ["userProfile"] });
		},
	});
};

export const useUpdateUserInfo = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (data: Partial<UpdateAllUserProfileParams>) =>
			profileApi.updateUserProfile(data),
		onError: (error: any) => {
			console.error("[Update Info Error]", error);
			const message = error?.message || "Something went wrong";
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
