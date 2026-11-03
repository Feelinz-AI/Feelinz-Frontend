import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";
import { formatBaseUrl } from "./format";
import { ENV } from "./env";
import { showToast } from "./utils";
import { getSession, signOut } from "next-auth/react";

const getApiBaseUrl = () => {
	if (typeof window !== "undefined") {
		return "/api/v1";
	}
	return formatBaseUrl(ENV.NEXT_PUBLIC_API_BASE_URL);
};

const API_BASE_URL = getApiBaseUrl();

let inMemoryAccessToken: string | null = null;
let inMemoryRefreshToken: string | null = null;

export const setAccessToken = (token: string | null) => {
	inMemoryAccessToken = token;
};

export const getAccessToken = (): string | null => {
	return inMemoryAccessToken;
};

export const setRefreshToken = (token: string | null) => {
	inMemoryRefreshToken = token;
};

export const getRefreshToken = (): string | null => {
	return inMemoryRefreshToken;
};

export const API = axios.create({
	baseURL: `${API_BASE_URL}`,
	timeout: 60000,
	withCredentials: true,
	headers: {
		Accept: "application/json",
	},
});

const attachAuthToken = async (config: InternalAxiosRequestConfig) => {
	let token = getAccessToken();

	if (!token) {
		try {
			const session = await getSession();
			token = (session?.user as any)?.auth || null;
			if (token) {
				setAccessToken(token);
			}
			if ((session?.user as any)?.refreshToken) {
				setRefreshToken((session.user as any).refreshToken);
			}
		} catch (e) {
			console.error("Error retrieving session for auth token:", e);
		}
	}

	if (token && config.headers) {
		config.headers.Authorization = `Bearer ${token}`;
	}

	return config;
};

API.interceptors.request.use(attachAuthToken, (error) => Promise.reject(error));

let isRefreshing = false;
let failedQueue: Array<{
	resolve: (token: string) => void;
	reject: (error: any) => void;
}> = [];

const processQueue = (error: any, token: string | null = null) => {
	failedQueue.forEach((prom) => {
		if (error) {
			prom.reject(error);
		} else if (token) {
			prom.resolve(token);
		}
	});
	failedQueue = [];
};

API.interceptors.response.use(
	(response) => response,
	async (error: AxiosError) => {
		const originalRequest = error.config as InternalAxiosRequestConfig & {
			_retry?: boolean;
		};

		if (!originalRequest || originalRequest.method === "options") {
			return Promise.reject(error);
		}

		const requestUrl = originalRequest.url || "";
		const isRefreshRequest = requestUrl.includes("/auth/refresh");

		if (error.response?.status === 401) {
			if (isRefreshRequest || originalRequest._retry) {
				setAccessToken(null);
				setRefreshToken(null);
				showToast("error", "Session Expired. Please login again.");
				try {
					await signOut({ redirect: false });
				} catch {}
				if (typeof window !== "undefined") {
					window.location.replace("/");
				}
				return Promise.reject(error);
			}

			if (isRefreshing) {
				return new Promise((resolve, reject) => {
					failedQueue.push({
						resolve: (newToken: string) => {
							if (originalRequest.headers) {
								originalRequest.headers.Authorization = `Bearer ${newToken}`;
							}
							resolve(API(originalRequest));
						},
						reject: (err: any) => reject(err),
					});
				});
			}

			originalRequest._retry = true;
			isRefreshing = true;

			try {
				let refreshToken = getRefreshToken();
				if (!refreshToken) {
					const session = await getSession();
					refreshToken = (session?.user as any)?.refreshToken || null;
				}

				const { data: refreshResponse } = await axios.post(
					`${API_BASE_URL}/auth/refresh`,
					refreshToken ? { refreshToken } : {},
					{ withCredentials: true },
				);

				const newAccessToken = refreshResponse?.data?.accessToken;
				const newRefreshToken = refreshResponse?.data?.refreshToken;

				if (!newAccessToken) {
					throw new Error("No access token returned from refresh endpoint");
				}

				setAccessToken(newAccessToken);
				if (newRefreshToken) setRefreshToken(newRefreshToken);

				processQueue(null, newAccessToken);

				if (originalRequest.headers) {
					originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
				}

				return API(originalRequest);
			} catch (refreshError) {
				processQueue(refreshError, null);
				setAccessToken(null);
				setRefreshToken(null);
				showToast("error", "Session Expired. Please login again.");
				try {
					await signOut({ redirect: false });
				} catch {}
				if (typeof window !== "undefined") {
					window.location.replace("/");
				}
				return Promise.reject(refreshError);
			} finally {
				isRefreshing = false;
			}
		}

		if (error.response?.status === 403) {
			showToast("error", "You do not have permission to perform this action.");
		}

		return Promise.reject(error);
	},
);

export default API;
