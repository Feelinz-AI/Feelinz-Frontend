import axios, { InternalAxiosRequestConfig } from "axios";

export const CLIENT_URL =
	import.meta.env.VITE_CLIENT_URL || "http://localhost:5173";

// export const API_BASE_URL =
// 	import.meta.env.VITE_API_BASE_URL || "https://api.feelinz.ai";

export const API_BASE_URL = import.meta.env.DEV
	? ""
	: import.meta.env.VITE_API_BASE_URL || "https://api.feelinz.ai";
export const API_URL = `${API_BASE_URL}/api/v1`;

let inMemoryAccessToken: string | null = null;
let inMemoryRefreshToken: string | null = null;

export const setAccessToken = (token: string | null) => {
	inMemoryAccessToken = token;
	try {
		if (token) {
			sessionStorage.setItem("feelinz-access-token", token);
		} else {
			sessionStorage.removeItem("feelinz-access-token");
		}
	} catch (error) {
		void error;
	}
};

export const getAccessToken = (): string | null => {
	if (inMemoryAccessToken) return inMemoryAccessToken;
	try {
		const stored = sessionStorage.getItem("feelinz-access-token");
		if (stored) {
			inMemoryAccessToken = stored;
			return stored;
		}
	} catch (error) {
		void error;
	}
	return null;
};

export const setRefreshToken = (token: string | null) => {
	inMemoryRefreshToken = token;
	try {
		if (token) {
			sessionStorage.setItem("feelinz-refresh-token", token);
		} else {
			sessionStorage.removeItem("feelinz-refresh-token");
		}
	} catch (error) {
		void error;
	}
};

export const getRefreshToken = (): string | null => {
	if (inMemoryRefreshToken) return inMemoryRefreshToken;
	try {
		const stored = sessionStorage.getItem("feelinz-refresh-token");
		if (stored) {
			inMemoryRefreshToken = stored;
			return stored;
		}
	} catch (error) {
		void error;
	}
	return null;
};

export const api = axios.create({
	baseURL: API_URL,
	timeout: 60000,
	// withCredentials: true,
	headers: {
		Accept: "application/json",
	},
});

export const axiosBaseUrl = axios.create({
	baseURL: API_URL,
});

api.interceptors.request.use(
	(config: InternalAxiosRequestConfig) => {
		const token = getAccessToken();

		if (token && config.headers) {
			config.headers.Authorization = `Bearer ${token}`;
		}
		return config;
	},
	(error) => Promise.reject(error),
);

// let isRefreshing = false;
// let failedQueue: Array<{
// 	resolve: (token: string) => void;
// 	reject: (error: any) => void;
// }> = [];

// const processQueue = (error: any, token: string | null = null) => {
// 	failedQueue.forEach((prom) => {
// 		if (error) {
// 			prom.reject(error);
// 		} else if (token) {
// 			prom.resolve(token);
// 		}
// 	});
// 	failedQueue = [];
// };

// api.interceptors.response.use(
// 	(response) => response,
// 	async (error: AxiosError) => {
// 		const originalRequest = error.config as
// 			| (InternalAxiosRequestConfig & {
// 					_retry?: boolean;
// 			  })
// 			| undefined;

// 		if (!originalRequest || originalRequest.method === "options") {
// 			return Promise.reject(error);
// 		}

// 		const requestUrl = originalRequest.url || "";
// 		const isRefreshRequest =
// 			requestUrl.includes("/auth/refresh") || requestUrl.includes("/refresh");
// 		const isAuthBypass =
// 			requestUrl.includes("/auth/login") ||
// 			requestUrl.includes("/auth/register") ||
// 			requestUrl.includes("/auth/authenticate") ||
// 			requestUrl.includes("/login-with-google") ||
// 			requestUrl.includes("/auth/password") ||
// 			requestUrl.includes("/auth/email") ||
// 			requestUrl.includes("/login") ||
// 			requestUrl.includes("/logout");

// 		if (error.response?.status === 401) {
// 			const isAlreadyOnAuthPage =
// 				typeof window !== "undefined" &&
// 				[
// 					"/signin",
// 					"/signup",
// 					"/verify-otp",
// 					"/verify-pin",
// 					"/recover-password",
// 					"/update-password",
// 				].some((path) => window.location.pathname.startsWith(path));

// 			if (isRefreshRequest || isAuthBypass || originalRequest._retry) {
// 				setAccessToken(null);
// 				setRefreshToken(null);
// 				if (!isAuthBypass && !isAlreadyOnAuthPage) {
// 					showToast("error", "Session expired. Please log in again.");
// 					if (typeof window !== "undefined") {
// 						window.location.replace("/signin");
// 					}
// 				}
// 				return Promise.reject(error);
// 			}

// 			if (isRefreshing) {
// 				return new Promise((resolve, reject) => {
// 					failedQueue.push({
// 						resolve: (newToken: string) => {
// 							if (originalRequest.headers) {
// 								originalRequest.headers.Authorization = `Bearer ${newToken}`;
// 							}
// 							resolve(api(originalRequest));
// 						},
// 						reject: (err: any) => reject(err),
// 					});
// 				});
// 			}

// 			originalRequest._retry = true;
// 			isRefreshing = true;

// 			try {
// 				const refreshToken = getRefreshToken();
// 				const response = await axios.post(
// 					`${API_URL}/auth/refresh`,
// 					refreshToken ? { refresh_token: refreshToken, refreshToken } : {},
// 					{ withCredentials: true },
// 				);

// 				const newAccessToken =
// 					response?.data?.token ||
// 					response?.data?.accessToken ||
// 					response?.data?.data?.token ||
// 					response?.data?.data?.accessToken;
// 				const newRefreshToken =
// 					response?.data?.refreshToken ||
// 					response?.data?.refresh_token ||
// 					response?.data?.data?.refreshToken;

// 				if (!newAccessToken) {
// 					throw new Error("No access token returned from refresh endpoint");
// 				}

// 				setAccessToken(newAccessToken);
// 				if (newRefreshToken) {
// 					setRefreshToken(newRefreshToken);
// 				}

// 				processQueue(null, newAccessToken);

// 				if (originalRequest.headers) {
// 					originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
// 				}

// 				return api(originalRequest);
// 			} catch (refreshError) {
// 				processQueue(refreshError, null);
// 				setAccessToken(null);
// 				setRefreshToken(null);
// 				if (!isAlreadyOnAuthPage) {
// 					showToast("error", "Session expired. Please log in again.");
// 					if (typeof window !== "undefined") {
// 						window.location.replace("/signin");
// 					}
// 				}
// 				return Promise.reject(refreshError);
// 			} finally {
// 				isRefreshing = false;
// 			}
// 		}

// 		return Promise.reject(error);
// 	},
// );

export default api;
