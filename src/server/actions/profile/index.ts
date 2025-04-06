import { AxiosResponse } from "axios";
import { handleApiError } from "@/lib/utils";
import api from "@/server/axios";

//QUERIES
const getUserProfile = async (): Promise<AxiosResponse["data"]> => {
	try {
		const response = await api.get("/user");

		return response.data;
	} catch (error) {
		handleApiError(error);
	}
};

const getUserReactions = async ({
	page,
}: {
	page: number;
}): Promise<AxiosResponse["data"]> => {
	try {
		const response = await api.get(`/user/reactions?pages=${page}`);

		return response.data;
	} catch (error) {
		handleApiError(error);
	}
};

const getUserReactionsById = async ({
	user_id,
}: {
	user_id: string;
}): Promise<AxiosResponse["data"]> => {
	try {
		const response = await api.get(`/user/reactions/${user_id}`);

		return response.data;
	} catch (error) {
		handleApiError(error);
	}
};
//MUTATIONS
const createMedia = async (
	formData: CreateMediaParams
): Promise<AxiosResponse["data"]> => {
	try {
		const response = await api.post(`/user/media`, formData);

		return response.data;
	} catch (error) {
		handleApiError(error);
	}
};

const postSelfie = async (
	formData: CreateMediaParams
): Promise<AxiosResponse["data"]> => {
	try {
		const response = await api.post(`/user/file`, formData);

		return response.data;
	} catch (error) {
		handleApiError(error);
	}
};

const deleteMedia = async ({
	media_id,
}: {
	media_id: string;
}): Promise<AxiosResponse["data"]> => {
	try {
		const response = await api.delete(`/user/media/${media_id}`);

		return response.data;
	} catch (error) {
		handleApiError(error);
	}
};

const updateUserProfile = async (
	payload: UpdateUserParams
): Promise<AxiosResponse["data"]> => {
	try {
		const response = await api.put(`/user`, payload);

		return response.data;
	} catch (error) {
		handleApiError(error);
	}
};

export const profileApi = {
	getUserProfile,
	getUserReactions,
	getUserReactionsById,

	createMedia,
	postSelfie,
	deleteMedia,
	updateUserProfile,
};
