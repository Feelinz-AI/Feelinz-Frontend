import {
	useMutation,
	useQuery,
	useQueryClient,
	UseQueryOptions,
} from "@tanstack/react-query";
import { showToast } from "@/lib/utils";
import { chatApi } from ".";
import { extractErrorMessage } from "@/lib/errorUtils";
import { chatQueryKeys } from "@/server/actions/queryKeys";
import { getFullName } from "@/lib";

export { chatQueryKeys };

// QUERIES ----------------------------------------------------------------
export const useGetAllUserChats = (enabled: boolean = true) => {
	return useQuery({
		queryKey: chatQueryKeys.lists(),
		queryFn: () => chatApi.getUserChats(),
		enabled,
		select: (data: GetUserChatsResponse) => {
			return data.data?.map((chat) => {
				return {
					...chat,
					other_user: {
						...chat.other_user,
						first_name: getFullName(chat.other_user, "No Name"),
					},
				};
			}) as UserChats[];
		},
	});
};

export const useGetUserChatMessages = (
	chat_id?: string,
	options?: UseQueryOptions<GetUserChatMessagesResponse>,
) => {
	return useQuery({
		...options,
		queryKey: chatQueryKeys.messages(chat_id || ""),
		queryFn: () => chatApi.getUserChatMessages({ chat_id: chat_id || "" }),
		enabled: Boolean(chat_id),
		select: (data) => {
			return data.data?.data as MessageResponseType[];
		},
		refetchOnMount: false,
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
