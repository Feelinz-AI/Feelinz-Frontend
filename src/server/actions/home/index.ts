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

const heartUser = async ({
	profile_id,
	type,
}: {
	profile_id: string;
	type: HeartUserType;
}): Promise<AxiosResponse["data"]> => {
	const payload = {
		type: type === "heart" ? "Heart" : type === "unheart" ? "Unheart" : "Clear",
	};
	try {
		const response = await api.post(`/matching/${profile_id}`, payload);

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
	profile_id,
}: {
	profile_id: string;
}): Promise<AxiosResponse["data"]> => {
	try {
		const response = await api.post(`/chat/know-more/${profile_id}`);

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
	heartUser,
};
