import { AxiosResponse } from "axios";
import axiosInstance, { axiosBaseUrl } from "../axios";
import { RegisterUserParams } from "@/types/api";
import { handleApiError } from "@/lib/utils";

const login = async (params: {
	email: string;
	password: string;
	remember?: boolean;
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
		console.log("REGISTER RESPONSE", response);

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
	token: number;
	user_id: string;
}): Promise<AxiosResponse["data"]> => {
	try {
		const response = await axiosBaseUrl.post(`/auth/email/verify`, params);

		return response;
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

const resendOtp = async (params: {
	email: string;
	user_id: string;
}): Promise<AxiosResponse["data"]> => {
	try {
		const response = await axiosBaseUrl.post(`/auth/email/resend`, params);
		return response.data;
	} catch (error) {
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
}): Promise<AxiosResponse["data"]> => {
	try {
		const response = await axiosInstance.post("/auth/password/reset", params);
		return response.data;
	} catch (error) {
		handleApiError(error);
	}
};

const logout = async (): Promise<AxiosResponse["data"]> => {
	try {
		const response = await axiosInstance.post(`/auth/logout`);
		console.log("LOGOUT RESPONSE", response);

		return response.data;
	} catch (error) {
		handleApiError(error);
	}
};

export const authApi = {
	login,
	register,
	logout,
	getAuthUser,
	verifyEmailOtp,
	resendOtp,
	forgotPassword,
	verifyResetPasswordOtp,
	resetPassword,
	loginWithGoogle,
};
