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
		const endpoint = query ? "/explore/search" : "/explore";
		const params = query ? { page, query } : { page };

		const response: AxiosResponse<PaginatedResponse> = await api.get(endpoint, {
			params,
		});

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
		type:
			reaction_type === "like"
				? "Like"
				: reaction_type === "dislike"
				? "Unlike"
				: "Clear",
	};

	try {
		const response = await api.post(`/explore/react/${article_id}`, payload);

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

const subscribeToChannel = async ({
	channel_id,
	type,
}: SubscribeToChannelParams): Promise<AxiosResponse["data"]> => {
	const method = type === "unsubscribe" ? api.delete : api.post;

	try {
		const response = await method(`/explore/subscribe/${channel_id}`);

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
	subscribeToChannel,
	reactToArticle,
};
