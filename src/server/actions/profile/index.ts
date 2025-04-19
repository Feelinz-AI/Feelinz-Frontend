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
	per_page,
}: {
	page: number;
	per_page?: number;
}): Promise<AxiosResponse["data"]> => {
	try {
		const response = await api.get("/user/reactions", {
			params: { page, per_page },
		});
		return response.data;
	} catch (error) {
		handleApiError(error);
	}
};

// THIRD USER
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

const getUserMedia = async ({
	page,
	per_page,
}: {
	page: number;
	per_page?: number;
}): Promise<AxiosResponse["data"]> => {
	try {
		const response = await api.get("/user/media", {
			params: { page, per_page },
		});
		return response.data;
	} catch (error) {
		handleApiError(error);
	}
};

//MUTATIONS
const createMedia = async (
	params: CreateMediaParams
): Promise<AxiosResponse["data"]> => {
	try {
		const formData = new FormData();
		formData.append("file", params.file);
		formData.append("type", params.type);
		const response = await api.post(`/user/media`, formData);

		return response.data;
	} catch (error) {
		handleApiError(error);
	}
};

const updateMedia = async (
	params: UpdateMediaParams
): Promise<AxiosResponse["data"]> => {
	try {
		const formData = new FormData();
		formData.append("file", params.file);
		formData.append("type", params.type);
		const response = await api.post(`/user/media/${params.media_id}`, formData);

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

const uploadImage = async (
	params: CreateMediaParams
): Promise<AxiosResponse["data"]> => {
	try {
		const formData = new FormData();
		formData.append("file", params.file);
		formData.append("type", params.type);
		const response = await api.post(`/user/file`, formData);

		return response.data;
	} catch (error) {
		handleApiError(error);
	}
};

const updateUserProfileInfo = async (
	payload: Partial<UpdateAllUserProfileParams>
): Promise<AxiosResponse["data"]> => {
	try {
		const response = await api.put(`/user`, payload);

		return response.data;
	} catch (error) {
		handleApiError(error);
	}
};
const makeProfilePicture = async (
	params: UpdateMediaParams
): Promise<AxiosResponse["data"]> => {
	try {
		const formData = new FormData();
		formData.append("file", params.file);
		formData.append("type", params.type);
		formData.append("media_id", params.media_id);
		const response = await api.post(`/user/media/profile`, params);

		return response.data;
	} catch (error) {
		handleApiError(error);
	}
};

export const profileApi = {
	getUserProfile,
	getUserReactions,
	getUserReactionsById,
	getUserMedia,

	createMedia,
	updateMedia,
	deleteMedia,
	uploadImage,
	updateUserProfileInfo,
	makeProfilePicture,
};
