import { AxiosResponse } from "axios";
import { handleApiError } from "@/lib/utils";
import api from "@/server/axios";

//QUERIES
const getAllArticles = async ({
	page,
	query,
}: {
	page: number;
	query: string;
}): Promise<PaginatedResponse> => {
	try {
		const response: AxiosResponse<PaginatedResponse> = await api.get(
			"/explore",
			{
				params: { page, query },
			}
		);

		return response.data;
	} catch (error) {
		handleApiError(error);
		throw error;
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
const reactToArticle = async (
	data: ReactToArticleParams
): Promise<AxiosResponse["data"]> => {
	const { article_id, reaction_type } = data;
	const payload = {
		type: reaction_type === "like" ? "Like" : "Unlike",
	};

	try {
		const response = await api.post(`/react/${article_id}`, payload);

		return response.data;
	} catch (error) {
		handleApiError(error);
	}
};

const bookmarkArticle = async ({
	article_id,
	type,
}: BookmarkArticleParams): Promise<AxiosResponse["data"]> => {
	const method = type === "unbookmark" ? api.delete : api.post;

	try {
		const response = await method(`/explore/book-mark/${article_id}`);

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
	deleteArticle,
	bookmarkArticle,
	reactToArticle,
};
