import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { showToast } from "@/lib/utils";
import { chatApi } from ".";
import { extractErrorMessage } from "@/lib/errorUtils";
import { chatQueryKeys } from "@/server/actions/queryKeys";

export { chatQueryKeys };

// QUERIES ----------------------------------------------------------------
export const useGetAllUserChats = () => {
	return useQuery({
		queryKey: chatQueryKeys.lists(),
		queryFn: () => chatApi.getUserChats(),
		select: (data) => {
			const response: UserChats[] =
				data.data?.map((chat: any) => {
					return {
						...chat,
						other_user: {
							...chat.other_user,
							first_name: chat.other_user.name || "No Name",
						},
					};
				}) || [];
			// Return first 3 items if length >= 4, otherwise return all
			return response.length >= 4 ? response.slice(0, 3) : response;
		},
		refetchOnMount: true,
		refetchOnWindowFocus: true,
	});
};

export const useGetUserChatMessages = (chat_id: string) => {
	return useQuery({
		queryKey: chatQueryKeys.messages(chat_id),
		queryFn: () => chatApi.getUserChatMessages({ chat_id }),
		enabled: !!chat_id,
		select: (data) => {
			return data.data?.data as MessageResponseType[];
		},
		retry: 1,
		refetchOnMount: false,
		refetchOnWindowFocus: false,
	});
};

// MUTATIONS
export const useRetrieveRandomChat = () => {
	return useMutation({
		mutationFn: () => chatApi.retrieveRandomChat(),
		onError: (error) => {
			const message = error?.message || "Something went wrong";
			showToast("info", message);
		},
		onSuccess: () => {
			showToast("info", "Random chat selected");
		},
	});
};

export const useSendMessage = () => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (data: SendMessageParams) => chatApi.sendMessage(data),
		onError: (error) => {
			const message = error?.message || "Something went wrong";
			console.error("[Send Message error]", error, message);
		},
		onSuccess: (_data, variables) => {
			queryClient.invalidateQueries({
				queryKey: chatQueryKeys.messages(variables?.chat_id),
			});
		},
	});
};

export const useAcceptChat = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (data: { chat_id: string }) => chatApi.acceptChat(data),
		onError: (error) => {
			const message = extractErrorMessage(error || "Something went wrong");
			showToast("info", message);
		},
		onSuccess: (data) => {
			console.log("[Accept Chat data]", data);

			queryClient.invalidateQueries({
				queryKey: chatQueryKeys.lists(),
			});
		},
	});
};
export const useBlockUser = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (data: ChatParamsMutation) => chatApi.blockUser(data),
		onError: (error) => {
			const message = error?.message || "Something went wrong";
			showToast("error", message);
			console.error("[Block user error]", error, message);
		},
		onSuccess: (data) => {
			queryClient.invalidateQueries({
				queryKey: chatQueryKeys.lists(),
			});

			const message = data?.message || "User blocked successfully";
			showToast("success", message);
		},
	});
};
export const useReportUser = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (data: ChatParamsMutation & { reason: string }) =>
			chatApi.reportUser(data),
		onError: (error) => {
			const message = error?.message || "Something went wrong";
			showToast("error", message);
			console.error("[Report user error]", error, message);
		},
		onSuccess: (data) => {
			queryClient.invalidateQueries({
				queryKey: chatQueryKeys.lists(),
			});

			const message = data?.message || "User reported successfully";
			showToast("success", message);
		},
	});
};

export const useDeleteChat = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (data: ChatParamsMutation) => chatApi.deleteChat(data),
		onError: (error) => {
			const message = error?.message || "Something went wrong";
			showToast("error", message);
			console.error("[Delete User error]", error, message);
		},
		onSuccess: (data) => {
			queryClient.invalidateQueries({
				queryKey: chatQueryKeys.lists(),
			});
			const message = data?.message || "User deleted successfully";
			showToast("success", message);
		},
	});
};
