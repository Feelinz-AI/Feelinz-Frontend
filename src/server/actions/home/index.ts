import { AxiosResponse } from "axios";
import { handleApiError } from "@/lib/utils";
import api from "@/server/axios";

//QUERIES
const getMatchingFive = async (): Promise<AxiosResponse["data"]> => {
	try {
		const response = await api.get("/matching/fabulous-five");

		return response.data;
	} catch (error) {
		handleApiError(error);
	}
};

// @ts-ignore
const heartUser = async ({
	id,
}: {
	id: string;
}): Promise<AxiosResponse["data"]> => {
	try {
		const response = await api.get(`/matching/${id}`);

		return response.data;
	} catch (error) {
		handleApiError(error);
	}
};

//MUTATIONS
const checkSessionStatus = async (): Promise<AxiosResponse["data"]> => {
	try {
		const response = await api.post(`/matching/check-session`);

		return response.data;
	} catch (error) {
		handleApiError(error);
	}
};

const createNewMatchSession = async (): Promise<AxiosResponse["data"]> => {
	try {
		const response = await api.post(`/matching/session`);

		return response.data;
	} catch (error) {
		handleApiError(error);
	}
};

const knowMore = async ({
	user_id,
}: {
	user_id: string;
}): Promise<AxiosResponse["data"]> => {
	try {
		const response = await api.post(`/chat/know-more/${user_id}`);

		return response.data;
	} catch (error) {
		handleApiError(error);
	}
};

export const matchApi = {
	getMatchingFive,
	checkSessionStatus,
	createNewMatchSession,
	knowMore,
};
