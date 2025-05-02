import { AxiosResponse } from "axios";
import { handleApiError } from "@/lib/utils";
import api from "@/server/axios";

//QUERIES
const getUserChats = async ({
	user_id,
}: {
	user_id: string;
}): Promise<AxiosResponse["data"]> => {
	try {
		const response = await api.get(`/chat/${user_id}`);

		return response.data;
	} catch (error) {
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
		const response = await api.post(`/chat/accept/`, { chat_id: chat_id });

		return response.data;
	} catch (error) {
		handleApiError(error);
	}
};
const sendChat = async ({
	chat_id,
	message,
}: {
	chat_id: string;
	message: string;
}): Promise<AxiosResponse["data"]> => {
	try {
		const response = await api.post(`/chat/send`, { chat_id, message });

		return response.data;
	} catch (error) {
		handleApiError(error);
	}
};

export const chatSlice = {
	getUserChats,
	acceptChat,
	sendChat,
};
