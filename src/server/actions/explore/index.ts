import { AxiosResponse } from "axios";
import { handleApiError } from "@/lib/utils";
import api from "@/server/axios";

//QUERIES
const getAllArticles = async (): Promise<AxiosResponse["data"]> => {
	try {
		const response = await api.get("/explore");

		return response.data;
	} catch (error) {
		handleApiError(error);
	}
};

const getArticleById = async ({
	article_id,
}: {
	article_id: string;
}): Promise<AxiosResponse["data"]> => {
	try {
		const response = await api.get(`/explore/${article_id}`);

		return response.data;
	} catch (error) {
		handleApiError(error);
	}
};

//MUTATIONS
const createPost = async (data: any): Promise<AxiosResponse["data"]> => {
	const payload = data;

	try {
		const response = await api.post(`/`, payload);

		return response.data;
	} catch (error) {
		handleApiError(error);
	}
};

const bookmarkArticle = async ({
	article_id,
}: {
	article_id: string;
}): Promise<AxiosResponse["data"]> => {
	try {
		const response = await api.post(`/explore/book-mark/${article_id}`);

		return response.data;
	} catch (error) {
		handleApiError(error);
	}
};

const deleteArticle = async ({
	article_id,
}: {
	article_id: string;
}): Promise<AxiosResponse["data"]> => {
	try {
		const response = await api.delete(`/explore/${article_id}`);

		return response.data;
	} catch (error) {
		handleApiError(error);
	}
};

export const exploreApi = {
	getAllArticles,
	getArticleById,
	createPost,
	deleteArticle,
	bookmarkArticle,
};
