import { AxiosResponse } from "axios";
import { handleApiError } from "@/lib/utils";
import api from "@/server/axios";

//QUERIES
const getAllBookmarks = async ({
	page,
}: {
	page: number;
}): Promise<PaginatedResponse> => {
	try {
		const response: AxiosResponse<PaginatedResponse> = await api.get(
			"/explore/book-mark",
			{
				params: { page },
			}
		);

		return response.data;
	} catch (error) {
		handleApiError(error);
		throw error;
	}
};

const getUserSubscription = async () => {
	try {
		const response = await api.get("/subscription/my-plan");
		return response.data;
	} catch (error) {
		handleApiError(error);
	}
};

const getAllPlans = async () => {
	try {
		const response = await api.get("/subscription/plans");
		return response.data;
	} catch (error) {
		handleApiError(error);
	}
};
const getUserPreference = async (): Promise<AxiosResponse["data"]> => {
	try {
		const response = await api.get("/user/preference");
		return response.data;
	} catch (error) {
		handleApiError(error);
	}
};

const cancelPlan = async (): Promise<AxiosResponse["data"]> => {
	try {
		const response = await api.get("/subscription/cancel");
		return response.data;
	} catch (error) {
		handleApiError(error);
	}
};

const getAllNotifications = async ({
	page,
}: {
	page: number;
}): Promise<GetAllNotificationsResponse> => {
	try {
		const response: AxiosResponse<GetAllNotificationsResponse> = await api.get(
			"/user/notifications",
			{
				params: { page },
			}
		);

		return response.data;
	} catch (error) {
		handleApiError(error);
		throw error;
	}
};

//MUTATIONS
const mutateUserPreference = async (
	params: CreatePreferenceParams & { type: "create" | "update" }
): Promise<AxiosResponse["data"]> => {
	const { type, ...payload } = params;

	const method = type === "create" ? api.post : api.put;

	try {
		const response = await method(`/user/preference`, payload);

		return response.data;
	} catch (error) {
		handleApiError(error);
	}
};

const changePassword = async (
	data: ChangePasswordParams
): Promise<AxiosResponse["data"]> => {
	const { current_password, password, password_confirmation } = data;

	const payload = {
		current_password,
		password,
		password_confirmation,
	};

	try {
		const response = await api.post("/user/password", payload);

		return response.data;
	} catch (error) {
		handleApiError(error);
	}
};

export const utilsApi = {
	getAllBookmarks,
	getUserPreference,
	getAllNotifications,
	getUserSubscription,
	getAllPlans,
	cancelPlan,

	mutateUserPreference,
	changePassword,
};
