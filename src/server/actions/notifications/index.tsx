import { AxiosResponse } from "axios";
import { handleApiError } from "@/lib/utils";
import api from "@/server/axios";

//QUERIES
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
			},
		);

		return response.data;
	} catch (error) {
		handleApiError(error);
		throw error;
	}
};

//MUTATIONS
const markNotificationAsRead = async (id: string) => {
	try {
		const response = await api.put(`/user/notifications/${id}`);

		return response.data;
	} catch (error) {
		handleApiError(error);
	}
};

const markAsReadAll = async ({}: {
	notification_ids: (string | number)[];
}): Promise<AxiosResponse["data"]> => {
	try {
		// const response = await api.put("/user/notifications/mark-read-all", {
		// 	notification_ids,
		// });

		const response = await api.put("/user/notifications");

		return response.data;
	} catch (error) {
		handleApiError(error);
	}
};

export const notificationsApi = {
	getAllNotifications,
	markNotificationAsRead,
	markAsReadAll,
};
