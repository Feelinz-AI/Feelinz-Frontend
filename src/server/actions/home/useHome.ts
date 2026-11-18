import { useCallback } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { matchApi } from ".";
import { showToast } from "@/lib/utils";
import { extractErrorMessage } from "@/lib/errorUtils";
import { chatQueryKeys, homeQueryKeys } from "@/server/actions/queryKeys";

export { homeQueryKeys };

const fetchSessionStatus = async (): Promise<CheckSessionType | null> => {
	const res: GetCheckSessionResponse = await matchApi.checkSessionStatus();
	return res?.data ?? null;
};

export const useGetMatchingFive = () => {
	return useQuery<GetDiscoveryProfilesResponse, Error, DiscoveryProfile[]>({
		queryKey: homeQueryKeys.matchingFive(),
		queryFn: () => matchApi.getMatchingFive(),
		select(data) {
			return data.data;
		},
	});
};

export const useSessionStatusQuery = (enabled: boolean = true) => {
	return useQuery<CheckSessionType | null, Error, CheckSessionType | null>({
		queryKey: homeQueryKeys.sessionStatus(),
		queryFn: fetchSessionStatus,
		refetchInterval: 60000, // 1 minute
		refetchOnWindowFocus: true,
		enabled,
		staleTime: 30000, // 30 seconds
	});
};

export const usePrefetchSessionStatus = () => {
	const queryClient = useQueryClient();

	return useCallback(() => {
		void queryClient.prefetchQuery({
			queryKey: homeQueryKeys.sessionStatus(),
			queryFn: fetchSessionStatus,
			staleTime: 5000, // 5 seconds
		});
	}, [queryClient]);
};

export const useCheckSessionStatus = () => {
	return useMutation({
		mutationKey: homeQueryKeys.sessionStatus(),
		mutationFn: () => matchApi.checkSessionStatus(),
		onError: (error: any) => {
			console.error("[Session Status Error]", error);
			const message = error?.message || "Something went wrong";
			showToast("error", message);
		},
		onSuccess: (_data: GetCheckSessionResponse) => {},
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
		onSuccess: (data: CreateNewSessionResponse) => {
			const message = data.data?.message || "Matching session started.";
			showToast("success", message);
			queryClient.invalidateQueries({ queryKey: homeQueryKeys.matchingFive() });
			queryClient.invalidateQueries({
				queryKey: homeQueryKeys.sessionStatus(),
			});
		},
	});
};

export const useKnowMore = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({ profile_id }: { profile_id: string }) =>
			matchApi.knowMore({ profile_id }),
		onError: (error: any) => {
			console.error("[Know More Error]", error);
			const message = extractErrorMessage(error, "Failed to start chat");
			showToast("info", message);
		},
		onSuccess: (_data: KnowMoreRequestResponse) => {
			queryClient.invalidateQueries({
				queryKey: chatQueryKeys.lists(),
			});
		},
	});
};

export const useHeartUser = () => {
	return useMutation({
		mutationFn: ({
			profile_id,
			type,
		}: {
			profile_id: string;
			type: HeartUserType;
		}) => matchApi.heartUser({ profile_id, type }),
		onError: (error: any) => {
			console.error("[Heart User Error]", error);
			const message = error?.message || "Something went wrong";
			showToast("info", message);
		},
		onSuccess: (data: HeartUserResponse) => {
			console.log("[Heart User data]", data);
		},
	});
};

export const useResetDailySession = () => {
	return useMutation({
		mutationFn: () => matchApi.resetDailySession(),
		onError: (error: any) => {
			console.error("[Session Reset Error]", error);
			showToast("error", error?.message || "Failed to reset session");
		},
		onSuccess: (data) => {
			console.log("[Session Reset Success]", data);
		},
	});
};
