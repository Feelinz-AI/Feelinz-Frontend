import {
	keepPreviousData,
	useMutation,
	useQuery,
	useQueryClient,
} from "@tanstack/react-query";
import { profileApi } from ".";
import { showToast } from "@/lib/utils";

export const useGetUserProfile = () => {
	return useQuery({
		queryKey: ["userProfile"],
		queryFn: () => profileApi.getUserProfile(),
	});
};

export const useGetUserReactions = ({
	page,
	perPage,
}: {
	page: number;
	perPage: number;
}) => {
	return useQuery({
		queryKey: ["userReactions", page, perPage],
		queryFn: () => profileApi.getUserReactions({ page, per_page: perPage }),
		placeholderData: keepPreviousData,
		refetchOnWindowFocus: false,
	});
};
export const useUpdateUserInfo = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (data: any) => profileApi.updateUserProfile(data),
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
