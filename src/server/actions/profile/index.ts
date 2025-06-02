import { AxiosResponse } from "axios";
import { handleApiError } from "@/lib/utils";
import api from "@/server/axios";
import axiosInstance from "../../axios";

//QUERIES
const getUserProfile = async (): Promise<AxiosResponse["data"]> => {
	try {
		const response = await api.get("/user");

		return response.data;
	} catch (error) {
		handleApiError(error);
	}
};

const getThirdUserProfile = async ({
	user_id,
}: {
	user_id: string;
}): Promise<AxiosResponse["data"]> => {
	try {
		const response = await api.get(`/user/${user_id}/users`);

		return response.data;
	} catch (error) {
		handleApiError(error);
	}
};

const getUserReactions = async ({
	page,
	per_page = 10,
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
	page,
	per_page = 10,
}: {
	user_id: string;
	page: number;
	per_page?: number;
}): Promise<AxiosResponse["data"]> => {
	try {
		const response = await api.get(`/user/reactions/${user_id}`, {
			params: { page, per_page },
		});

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

const getThirdUserMedia = async ({
	user_id,
	page,
	per_page,
}: {
	user_id: string;
	page: number;
	per_page?: number;
}): Promise<AxiosResponse["data"]> => {
	try {
		const response = await api.get(`/user/media/${user_id}`, {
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
	const verify_user_token =
		sessionStorage.getItem("verify_user_token") ||
		sessionStorage.getItem("feelingz-token");
	const verify_token = verify_user_token ? JSON.parse(verify_user_token) : "";
	try {
		const formData = new FormData();
		formData.append("file", params.file);
		formData.append("type", params.type);
		const response = await axiosInstance.post(`/user/file`, formData, {
			headers: {
				Authorization: `Bearer ${verify_token}`,
			},
		});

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
const makeProfilePicture = async (params: {
	media_id: string;
}): Promise<AxiosResponse["data"]> => {
	try {
		const response = await api.post(`/user/media_profile`, params);

		return response.data;
	} catch (error) {
		handleApiError(error);
	}
};

const makeReactionInvisible = async ({
	reaction_id,
}: {
	reaction_id: string;
}): Promise<AxiosResponse["data"]> => {
	try {
		const response = await api.post(`/user/reactions/${reaction_id}`);

		return response.data;
	} catch (error) {
		handleApiError(error);
	}
};

export const profileApi = {
	getUserProfile,
	getThirdUserProfile,
	getUserReactions,
	getUserReactionsById,
	getUserMedia,
	getThirdUserMedia,

	createMedia,
	updateMedia,
	deleteMedia,
	uploadImage,
	updateUserProfileInfo,
	makeProfilePicture,
	makeReactionInvisible,
};
