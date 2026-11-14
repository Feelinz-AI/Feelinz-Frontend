import axios, { AxiosResponse } from "axios";
import { handleApiError } from "@/lib/utils";
import api from "@/server/axios";

//QUERIES
const getUserChats = async (): Promise<AxiosResponse["data"]> => {
	try {
		const response = await api.get(`/chat`);

		return response.data;
	} catch (error) {
		handleApiError(error);
	}
};

const getUserChatMessages = async ({
	chat_id,
}: {
	chat_id: string;
}): Promise<AxiosResponse["data"]> => {
	try {
		const response = await api.get(`/chat/messages/${chat_id}`);

		return response.data;
	} catch (error) {
		if (axios.isAxiosError(error) && error.response?.status === 404) {
			return { data: { data: [] } };
		}
		handleApiError(error);
	}
};

//MUTATIONS
const acceptChat = async ({
	chat_id,
}: {
	chat_id: string;
}): Promise<AxiosResponse["data"]> => {
	try {
		const response = await api.post(`/chat/accept`, { chat_id: chat_id });

		return response.data;
	} catch (error) {
		handleApiError(error);
	}
};

const sendMessage = async ({
	chat_id,
	message,
}: SendMessageParams): Promise<AxiosResponse["data"]> => {
	try {
		const response = await api.post(`/chat/send`, { chat_id, message });

		return response.data;
	} catch (error) {
		handleApiError(error);
	}
};

const retrieveRandomChat = async (): Promise<AxiosResponse["data"]> => {
	try {
		const response = await api.post(`/chat/random-chat`);

		return response.data;
	} catch (error) {
		handleApiError(error);
	}
};

const blockUser = async ({
	chat_id,
}: ChatParamsMutation): Promise<AxiosResponse["data"]> => {
	try {
		const response = await api.post(`/chat/${chat_id}/block`);

		return response.data;
	} catch (error) {
		handleApiError(error);
	}
};

const reportUser = async ({
	chat_id,
	reason,
}: {
	chat_id: string;
	reason: string;
}): Promise<AxiosResponse["data"]> => {
	try {
		const response = await api.post(`/chat/report`, { chat_id, reason });

		return response.data;
	} catch (error) {
		handleApiError(error);
	}
};

const deleteChat = async ({
	chat_id,
}: ChatParamsMutation): Promise<AxiosResponse["data"]> => {
	try {
		const response = await api.delete(`/chat/${chat_id}`);

		return response.data;
	} catch (error) {
		handleApiError(error);
	}
};
export const chatApi = {
	getUserChats,
	getUserChatMessages,

	acceptChat,
	sendMessage,
	retrieveRandomChat,

	blockUser,
	reportUser,
	deleteChat,
};
