import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { matchApi } from ".";
import { showToast } from "@/lib/utils";

export const useGetMatchingFive = () => {
	return useQuery({
		queryKey: ["getMatchingFive"],
		queryFn: () => matchApi.getMatchingFive(),
	});
};

export const useCheckSessionStatus = () => {
	return useMutation({
		mutationFn: () => matchApi.checkSessionStatus(),
		onError: (error: any) => {
			console.error("[Session Status Error]", error);
			const message = error?.message || "Something went wrong";
			showToast("error", message);
		},
		onSuccess: (data) => {
			console.log("[Session Status data]", data);
		},
	});
};

export const useCreateNewSession = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: () => matchApi.createNewMatchSession(),
		onError: (error: any) => {
			console.error("[Create Session Error]", error);
			const message = error?.message || "Something went wrong";
			showToast("error", message);
		},
		onSuccess: (data) => {
			console.log("[Create Session data]", data);
			const message = data?.message || "New Session created successfully";
			showToast("success", message);
			queryClient.invalidateQueries({ queryKey: ["getMatchingFive"] });
		},
	});
};
