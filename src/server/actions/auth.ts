import axiosInstance, { axiosBaseUrl } from "../axios";
import { AxiosResponse } from "axios";
import { handleApiError } from "@/lib/utils";

const login = async (params: {
	email: string;
	password: string;
}): Promise<AxiosResponse["data"]> => {
	try {
		const response = await axiosBaseUrl.post(`/auth/login`, params);

		return response.data;
	} catch (error) {
		handleApiError(error);
	}
};

const register = async (
	params: RegisterUserParams
): Promise<AxiosResponse["data"]> => {
	const { email, password, password_confirmation } = params;

	const payload = {
		email,
		password,
		password_confirmation,
	};

	try {
		const response = await axiosBaseUrl.post(`/auth/register`, payload);

		return response.data;
	} catch (error) {
		handleApiError(error);
	}
};

const loginWithGoogle = async (): Promise<AxiosResponse["data"]> => {
	try {
		const response = await axiosBaseUrl.get("/login-with-google");
		console.log("LOGIN WITH GOOGLE RESPONSE", response);

		return response.data;
	} catch (error) {
		handleApiError(error);
	}
};

const getAuthUser = async (): Promise<AxiosResponse["data"]> => {
	try {
		const response = await axiosInstance.get("/user");

		return response.data;
	} catch (error) {
		handleApiError(error);
	}
};

const verifyEmailOtp = async (params: {
	user_id: string;
	token: number;
}): Promise<AxiosResponse["data"]> => {
	try {
		const response = await axiosBaseUrl.post(`/auth/email/verify`, params);

		return response?.data;
	} catch (error) {
		handleApiError(error);
	}
};

const verifyResetPasswordOtp = async (params: {
	token: number;
	email: string;
}): Promise<AxiosResponse["data"]> => {
	try {
		const response = await axiosBaseUrl.post(`/auth/password/verify`, params);

		return response.data;
	} catch (error) {
		handleApiError(error);
	}
};

const resendOtp = async (
	params: {
		email: string;
		user_id: string;
	},
	signal?: AbortSignal
): Promise<AxiosResponse["data"]> => {
	try {
		const response = await axiosBaseUrl.post(`/auth/email/resend`, params, {
			signal,
		});
		return response.data;
	} catch (error: any) {
		handleApiError(error);
	}
};

const forgotPassword = async (params: {
	email: string;
}): Promise<AxiosResponse["data"]> => {
	try {
		const response = await axiosBaseUrl.post("/auth/password/forgot", params);
		return response.data;
	} catch (error) {
		handleApiError(error);
	}
};

const resetPassword = async (params: {
	password: string;
	password_confirmation: string;
	reset_token: string;
}): Promise<AxiosResponse["data"]> => {
	try {
		const response = await axiosInstance.put(
			"/auth/password/reset",
			{
				password: params.password,
				password_confirmation: params.password_confirmation,
			},
			{
				headers: {
					Authorization: `Bearer ${params.reset_token}`,
				},
			}
		);

		return response.data;
	} catch (error) {
		handleApiError(error);
	}
};

const userInfoRegister = async (
	payload: UserInfoParams
): Promise<AxiosResponse["data"]> => {
	const verify_user_token =
		sessionStorage.getItem("verify_user_token") ||
		sessionStorage.getItem("feelingz-token");
	const verify_token = verify_user_token ? JSON.parse(verify_user_token) : "";

	try {
		const response = await axiosInstance.put(`/user`, payload, {
			headers: {
				Authorization: `Bearer ${verify_token}`,
			},
		});

		return response.data;
	} catch (error) {
		handleApiError(error);
	}
};

const makePayment = async (payload: {
	email: string;
	amount: number;
}): Promise<AxiosResponse["data"]> => {
	const verify_user_token =
		sessionStorage.getItem("verify_user_token") ||
		sessionStorage.getItem("feelingz-token");
	const verify_token = verify_user_token ? JSON.parse(verify_user_token) : "";

	try {
		const response = await axiosInstance.post(`/payment/init`, payload, {
			headers: {
				Authorization: `Bearer ${verify_token}`,
			},
		});

		return response.data;
	} catch (error) {
		handleApiError(error);
	}
};

const logout = async (): Promise<AxiosResponse["data"]> => {
	try {
		const response = await axiosInstance.post(`/logout`);

		return response.data;
	} catch (error) {
		handleApiError(error);
	}
};

const deleteAccount = async (): Promise<AxiosResponse["data"]> => {
	try {
		const response = await axiosInstance.delete(`/user/delete`);

		return response.data;
	} catch (error) {
		handleApiError(error);
	}
};

export const authApi = {
	getAuthUser,
	login,
	register,
	loginWithGoogle,
	userInfoRegister,
	verifyEmailOtp,
	resendOtp,
	forgotPassword,
	verifyResetPasswordOtp,
	resetPassword,
	makePayment,
	logout,
	deleteAccount,
};
