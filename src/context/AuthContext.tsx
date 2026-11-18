import {
	createContext,
	Dispatch,
	PropsWithChildren,
	SetStateAction,
	useCallback,
	useContext,
	useEffect,
	useRef,
	useState,
} from "react";
import { useQueryClient } from "@tanstack/react-query";
import { NavigateFunction, useLocation } from "react-router-dom";
import { profileQueryKeys } from "@/server/actions/queryKeys";
import {
	axiosBaseUrl,
	getAccessToken,
	getRefreshToken,
	setAccessToken,
	setRefreshToken,
} from "@/lib/axios";
import { showToast } from "@/lib/utils";
import { extractErrorMessage } from "@/lib/errorUtils";
import { getFullName } from "@/lib";
import { authApi } from "@/server/actions/auth";
import { profileApi } from "@/server/actions/profile";

type AuthContextType = {
	user?: UserType | null;
	setUser: Dispatch<SetStateAction<UserType | null | undefined>>;
	token?: string | null;
	handleLogin: (
		email: string,
		password: string,
		remember?: boolean,
		returnTo?: string,
	) => Promise<void>;
	handleRegister: (data: RegisterUserParams) => Promise<void>;
	handleVerifyOtp: (userId: string, otp: number) => Promise<void>;
	handleResendOtp: (
		email: string,
		user_id: string,
		options?: { signal?: AbortSignal },
	) => Promise<void>;
	handleForgotPassword: (email: string) => Promise<void>;
	handleVerifyPasswordPin: (pin: number, email: string) => Promise<void>;
	handleResetPassword: (
		password: string,
		password_confirmation: string,
		reset_token: string,
	) => Promise<void>;
	handleUpdateUserProfile: (data: UserInfoParams) => Promise<void>;
	handleVerificationPayment: (payload: SubscriptionParams) => Promise<void>;
	handleLogout: () => Promise<void>;
	handleDeleteAccount: () => Promise<void>;
	handleGoogleResponse: (
		response: {
			credential?: string;
			id_token?: string;
			google_token?: string;
			code?: string;
		},
		returnTo: string,
	) => Promise<void>;
	clearUser: () => Promise<void>;
	isLoadingAuth?: boolean;
	isCheckingAuth?: boolean;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

type AuthProviderType = PropsWithChildren & {
	navigate: NavigateFunction;
};

const hasStoredToken = Boolean(getAccessToken() || getRefreshToken());
export default function AuthProvider({
	children,
	navigate,
	...props
}: AuthProviderType) {
	const queryClient = useQueryClient();
	const [user, setUser] = useState<UserType | null | undefined>(
		hasStoredToken ? undefined : null,
	);
	const [token, setToken] = useState<string | null>(() => getAccessToken());
	const [isLoadingAuth, setIsLoadingAuth] = useState(false);
	const [isCheckingAuth, setIsCheckingAuth] = useState(hasStoredToken);
	const { pathname } = useLocation();
	const prevPathRef = useRef(pathname);

	const fetchUser = async (showLoading: boolean = false) => {
		if (!getAccessToken() && !getRefreshToken()) {
			// setUser(null);
			// setToken(null);
			clearUser();
			setIsCheckingAuth(false);
			return;
		}

		if (showLoading) {
			setIsCheckingAuth(true);
		}

		try {
			const res = await profileApi.getUserProfile();

			if (res?.status !== 200)
				throw new Error(res?.message || "Error getting authenticated user");

			const currentAccessToken = getAccessToken() || "";
			const currentUser = await setUserSession(res.data, currentAccessToken);

			if (!currentUser.is_verified && !window.location.search.includes("sso")) {
				navigate("/verify-otp");
			} else if (window.location.pathname === "/verify-otp") {
				navigate("/explore");
			}
		} catch (error: any) {
			setToken(null);
			setUser(null);
			setAccessToken(null);
		} finally {
			if (showLoading) {
				setIsCheckingAuth(false);
			}
		}
	};

	useEffect(() => {
		fetchUser(true);
	}, []);

	useEffect(() => {
		const prev = prevPathRef.current;
		prevPathRef.current = pathname;

		const wasInChat = prev.startsWith("/chat");
		const isInChat = pathname.startsWith("/chat");
		const wasInHome = prev.startsWith("/home");
		const isInHome = pathname.startsWith("/home");

		if ((isInChat && !wasInChat) || (isInHome && !wasInHome)) {
			fetchUser(false);
		}
	}, [pathname]);

	const setUserSession = useCallback(
		async (
			user: any,
			authToken: string,
			_ssoAuth?: boolean,
			refreshToken?: string,
		): Promise<UserType> => {
			const currentUser = {
				...user,
				// is_verified: 1,
				// status: "active",
				// gender: "female",
				// is_email_verified: ssoAuth || Boolean(user.is_verified),
				userId: user.id,
				full_name: getFullName(user),
			};

			setUser(currentUser);
			setToken(authToken);
			setAccessToken(authToken);
			if (refreshToken) {
				setRefreshToken(refreshToken);
			}
			queryClient.setQueryData(profileQueryKeys.userProfile(), {
				data: currentUser,
			});

			return currentUser;
		},
		[queryClient],
	);

	const handleLogin = async (
		email: string,
		password: string,
		_?: boolean,
		returnTo?: string,
	) => {
		if (!email || !password) return;
		setIsLoadingAuth(true);

		try {
			const res = await authApi.login({ email, password });

			if (!res?.data || res?.status !== 200)
				throw new Error(res?.message || "Error signing in");

			const user = res.data?.user;
			const authToken = res.data?.token;
			// const refreshToken = res.data?.refresh_token || res.data?.refreshToken;
			const message = res?.message || "Logged In successfully";

			if (!user) throw new Error("Error signing in");

			await setUserSession(
				{ ...user, active_chats: res?.data?.active_chats },
				authToken,
				false,
				// refreshToken,
			);

			showToast("success", message);

			if (!user.is_verified) {
				if (typeof window !== "undefined") {
					sessionStorage.setItem(
						"pending_verification",
						JSON.stringify({
							email: user?.email,
							userId: user?.id || "",
							needsOtp: true,
						}),
					);
				}
				navigate("/verify-otp", {
					replace: true,
					state: {
						email: user?.email,
						userId: user?.id || "",
						fromLogin: true,
					},
				});
				return;
			}

			// const hasCompletedProfile = Boolean(
			// 	user?.first_name && user?.gender && user?.dob,
			// );

			// navigate(
			// 	hasCompletedProfile
			// 		? returnTo && returnTo !== "/"
			// 			? returnTo
			// 			: "/explore"
			// 		: "/user-info",
			// 	{ replace: true },
			// );

			navigate(returnTo && returnTo !== "/" ? returnTo : "/explore", {
				replace: true,
			});
		} catch (error: any) {
			// null - request made and it failed
			let message = "Error signing in";
			message = extractErrorMessage(error);

			clearUser();
			showToast("error", message);
		} finally {
			setIsLoadingAuth(false);
		}
	};

	const handleGoogleResponse = async (
		response: {
			credential?: string;
			id_token?: string;
			google_token?: string;
			code?: string;
		},
		_returnTo: string,
	) => {
		setIsLoadingAuth(true);
		try {
			const googleToken = response?.credential;
			// response?.id_token ||
			// response?.google_token ||
			// response?.code;

			if (!googleToken) {
				throw new Error("No Google token received");
			}

			const { data: res } = await axiosBaseUrl.post(`/auth/authenticate`, {
				google_token: googleToken,
			});
			if (res?.status !== 200) {
				throw new Error(res?.message || "Authentication failed");
			}

			const data = res.data;
			const user = data?.user;
			const authToken = data?.token;
			const refreshToken = data?.refresh_token || data?.refreshToken;

			if (user) {
				setUserSession(user, authToken, false, refreshToken);

				// const hasCompletedProfile = Boolean(
				// 	user?.first_name && user?.gender && user?.dob,
				// );

				// if (user.status !== "completed") {
				// 	navigate("/user-info", { replace: true });
				// } else {
				// 	navigate(_returnTo || "/explore", { replace: true });
				// }

				navigate(_returnTo || "/explore", { replace: true });
			}
		} catch (error: unknown) {
			const message =
				error instanceof Error
					? error.message
					: "Failed to authenticate with Google";
			showToast("error", message);

			throw error;
		} finally {
			setIsLoadingAuth(false);
		}
	};

	const handleRegister = async (data: RegisterUserParams) => {
		setIsLoadingAuth(true);

		try {
			const res = await authApi.register(data);

			if (!res?.data || res?.status !== 200)
				throw new Error(res?.message || "User registration failed");
			const user = res.data?.user || res.data;
			const email = user?.email;
			const userId = user?.id || "";

			if (typeof window !== "undefined") {
				sessionStorage.setItem(
					"pending_verification",
					JSON.stringify({ email, userId }),
				);
			}

			setIsLoadingAuth(false);
			navigate("/verify-otp", {
				state: { email, userId },
			});
		} catch (error: unknown) {
			const err = error as { message?: string };
			let message = err?.message || "Registration failed. Please try again.";

			message = extractErrorMessage(error);
			showToast("error", message);
			setIsLoadingAuth(false);
		}
	};

	const handleVerifyOtp = useCallback(
		async (user_id: string, token: number) => {
			if (!token || !user_id) return;
			setIsLoadingAuth(true);

			try {
				const res = await authApi.verifyEmailOtp({ user_id, token });

				if (res?.status !== 200)
					throw new Error(res?.message || "OTP verification failed");

				const user = res.data?.user;
				const authToken = res.data?.token;

				if (!user) throw new Error("Error signing in");

				if (typeof window !== "undefined") {
					sessionStorage.removeItem("pending_verification");
					sessionStorage.removeItem("otp_timer_expiry");
				}

				await setUserSession(
					{ ...user, active_chats: res?.data?.active_chats },
					authToken,
				);
				setIsLoadingAuth(false);
				navigate("/user-info", {
					replace: true,
				});
			} catch (error: unknown) {
				setIsLoadingAuth(false);
				const err = error as { message?: string };
				const errorMessage =
					err?.message || "Failed to verify OTP. Please try again.";

				showToast("error", errorMessage);
				throw error;
			}
		},
		[navigate, setUserSession],
	);

	const handleResendOtp = useCallback(
		async (
			email: string,
			user_id: string,
			options?: { signal?: AbortSignal },
		) => {
			if (!email || !user_id) return;
			try {
				const res = await authApi.resendOtp(
					{ email, user_id },
					options?.signal,
				);
				if (res?.status !== 200)
					throw new Error(res?.message || "Failed to resend OTP");

				const message = res?.message || "OTP resent successfully.";
				showToast("success", message);
			} catch (error: unknown) {
				const err = error as { name?: string; message?: string };
				if (err?.name === "AbortError" || err?.name === "CanceledError") {
					return;
				}
				const errorMessage = err?.message || "Failed to resend OTP";
				showToast("error", errorMessage);
				throw error;
			}
		},
		[],
	);

	const handleForgotPassword = async (email: string) => {
		if (!email) return;
		setIsLoadingAuth(true);
		let message;

		try {
			const res = await authApi.forgotPassword({ email });
			if (res?.status !== 200)
				throw new Error(res?.message || "Failed to reset password");

			message = res?.message || "Email Sent successfully.";
			showToast(
				"success",
				message,
				"A 6-digit PIN has been sent to your email.",
			);
			navigate("/verify-pin", { state: { email } });
		} catch (error: any) {
			const errorMessage =
				error?.message || "Failed to reset password. Please try again.";

			showToast("error", errorMessage);
		} finally {
			setIsLoadingAuth(false);
		}
	};

	const handleVerifyPasswordPin = async (token: number, email: string) => {
		if (!token || !email) return;
		setIsLoadingAuth(true);

		try {
			const res = await authApi.verifyResetPasswordOtp({ token, email });

			if (!res?.data || res?.status !== 200)
				throw new Error(res?.message || "Failed to verify pin");
			const message = res.message || "PIN verified successfully.";
			const reset_token = res.data?.token;

			showToast("success", message);
			navigate("/update-password", {
				state: { reset_token },
			});
		} catch (error: any) {
			const errorMessage =
				error?.message || "Failed to verify pin. Please try again.";
			showToast("error", errorMessage);
		} finally {
			setIsLoadingAuth(false);
		}
	};

	const handleResetPassword = async (
		password: string,
		password_confirmation: string,
		reset_token: string,
	) => {
		if (!password || !password_confirmation) return;
		setIsLoadingAuth(true);

		let message;

		try {
			const res = await authApi.resetPassword({
				password,
				password_confirmation,
				reset_token,
			});

			if (res?.status !== 200)
				throw new Error(res?.message || "Failed to reset	password");

			message = res?.message || "Password reset successful.";
			showToast("success", message);
			navigate("/signin");
		} catch (error: any) {
			const errorMessage =
				error?.message || "Failed to reset password. Please try again.";
			showToast("error", errorMessage);
		} finally {
			setIsLoadingAuth(false);
		}
	};

	const handleUpdateUserProfile = async (data: UserInfoParams) => {
		setIsLoadingAuth(true);

		let message;

		try {
			const res = await authApi.userInfoRegister(data);

			if (res?.status !== 200)
				throw new Error(res?.message || "Something went wrong");

			navigate("/verify-photo");
			message = res?.message || "User information updated successfully.";
			showToast("success", message);
		} catch (error: any) {
			const message = extractErrorMessage(
				error,
				"Failed to update user information. Please try again.",
			);

			showToast("error", message);
			navigate("/verify-photo");
		} finally {
			setIsLoadingAuth(false);
		}
	};

	const handleLogout = async () => {
		setIsLoadingAuth(true);
		try {
			await authApi.logout();
			clearUser();

			showToast("success", "Logged out successfully");
			navigate("/signin");
		} catch (error: any) {
			const message = error?.message || "Something went wrong!";
			showToast("error", message, "Please try again.");
		} finally {
			setIsLoadingAuth(false);
		}
	};

	const clearUser = async () => {
		try {
			setToken(null);
			setUser(null);
			setAccessToken(null);
			setRefreshToken(null);
			queryClient.removeQueries({ queryKey: profileQueryKeys.userProfile() });
		} catch (error: any) {}
	};

	const handleDeleteAccount = async () => {
		try {
			await authApi.deleteAccount();
			clearUser();

			showToast("success", "Account deleted successfully");
			navigate("/signin");
		} catch (error: any) {
			const message = error?.message || "Something went wrong!";
			showToast("error", message, "Please try again.");
		}
	};

	const handleVerificationPayment = async ({
		email,
		amount,
		slug,
	}: SubscriptionParams) => {
		try {
			const res = await authApi.makePayment({ email, amount, slug });

			if (res?.status !== 200)
				throw new Error(res?.message || "Something went wrong");
			const payment_link = res?.data?.authorization_url;

			if (payment_link && res?.data?.status) {
				window.location.href = payment_link;
			} else {
				showToast("info", "No payment link found");
			}
		} catch (error: any) {
			const message = extractErrorMessage(error, "Payment initiation failed!");
			showToast("error", message);
			throw error;
		}
	};

	return (
		<AuthContext.Provider
			value={{
				user,
				setUser,
				token,
				isLoadingAuth,
				isCheckingAuth,
				handleLogin,
				handleRegister,
				handleVerifyOtp,
				handleResendOtp,
				handleForgotPassword,
				handleVerifyPasswordPin,
				handleResetPassword,
				handleGoogleResponse,
				handleUpdateUserProfile,
				handleVerificationPayment,
				handleDeleteAccount,
				handleLogout,
				clearUser,
			}}
			{...props}
		>
			{children}
		</AuthContext.Provider>
	);
}

export function useAuth() {
	const context = useContext(AuthContext);

	if (!context) {
		throw new Error("useAuth must be used within an AuthProvider");
	}

	return context;
}
