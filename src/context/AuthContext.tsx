import {
	createContext,
	PropsWithChildren,
	useContext,
	useEffect,
	useState,
} from "react";
import { authApi } from "@/server/actions/auth";
import { NavigateFunction } from "react-router-dom";
import { useCallback } from "react";
import { axiosBaseUrl } from "@/server/axios";
import { showToast } from "@/lib/utils";
import { extractErrorMessage } from "@/lib/errorUtils";

type AuthContextType = {
	user?: UserType | null;
	token?: string | null;
	handleLogin: (
		email: string,
		password: string,
		remember?: boolean,
		returnTo?: string
	) => Promise<void>;
	handleRegister: (data: RegisterUserParams) => Promise<void>;
	handleVerifyOtp: (userId: string, otp: number) => Promise<void>;
	handleResendOtp: (
		email: string,
		user_id: string,
		options?: { signal?: AbortSignal }
	) => Promise<void>;
	handleForgotPassword: (email: string) => Promise<void>;
	handleVerifyPasswordPin: (pin: number, email: string) => Promise<void>;
	handleResetPassword: (
		password: string,
		password_confirmation: string,
		reset_token: string
	) => Promise<void>;
	handleUpdateUserProfile: (data: UserInfoParams) => Promise<void>;
	handleVerificationPayment: (email: string, amount: number) => Promise<void>;
	handleLogout: () => Promise<void>;
	handleDeleteAccount: () => Promise<void>;
	handleGoogleResponse: (response: any, returnTo?: string) => void;
	fetchGoogleAuthUser: (token: string) => Promise<void>;
	isAuthenticated?: boolean;
	isLoadingAuth?: boolean;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

type AuthProviderType = PropsWithChildren & {
	navigate: NavigateFunction;
};

export default function AuthProvider({
	children,
	navigate,
	...props
}: AuthProviderType) {
	const [user, setUser] = useState<UserType | null>();
	const [token, setToken] = useState<string | null>();
	const [isAuthenticated, setIsAuthenticated] = useState(false);
	const [isLoadingAuth, setIsLoadingAuth] = useState(false);

	const fetchGoogleAuthUser = async (token: string) => {
		try {
			const res = await axiosBaseUrl.get("/user", {
				headers: {
					Authorization: `Bearer ${token}`,
				},
			});

			if (!res?.data) throw new Error("Error getting authenticated user");

			const user = res.data?.data;
			const currentUser = setUserSession(user, token, true);

			if (
				!currentUser.is_email_verified &&
				!window.location.search.includes("sso")
			) {
				navigate("/verify-otp");
			} else if (window.location.pathname === "/verify-otp") {
				navigate("/");
			}
		} catch (error) {
			const storedUser = sessionStorage.getItem("feelingz-currentUser");
			const storedToken = sessionStorage.getItem("feelingz-token");

			if (storedUser && storedToken) {
				const currentUser = JSON.parse(storedUser);
				setToken(JSON.parse(storedToken));
				setUser(currentUser);
				setIsAuthenticated(true);
			} else {
				setToken(null);
				setUser(null);
				setIsAuthenticated(false);
			}
		}
	};

	useEffect(() => {
		const fetchUser = async () => {
			try {
				const res = await authApi.getAuthUser();

				if (res?.status !== 200)
					throw new Error(res?.message || "Error getting authenticated user");

				const token = sessionStorage.getItem("feelingz-token");
				let parsedToken = "";
				try {
					parsedToken = token ? JSON.parse(token) : "";
				} catch (parseError) {
					console.error("Token parsing error:", parseError);
					throw new Error("Invalid session token");
				}
				const currentUser = setUserSession(res.data, parsedToken);

				if (
					!currentUser.is_email_verified &&
					!window.location.search.includes("sso")
				) {
					navigate("/verify-otp");
				} else if (window.location.pathname === "/verify-otp") {
					navigate("/");
				}
			} catch (error: any) {
				console.log("error", error?.message);
				const storedUser = sessionStorage.getItem("feelingz-currentUser");
				const token = sessionStorage.getItem("feelingz-token");

				try {
					if (storedUser && token) {
						const currentUser = JSON.parse(storedUser);
						setToken(JSON.parse(token));
						setUser(currentUser);
						setIsAuthenticated(true);
					} else {
						setToken(null);
						setUser(null);
						setIsAuthenticated(false);
						navigate("/signin");
					}
				} catch (parseError) {
					console.error("Session storage parsing error:", parseError);
					setToken(null);
					setUser(null);
					setIsAuthenticated(false);
					navigate("/signin");
				}
			}
		};
		fetchUser();
	}, []);

	const setUserSession = useCallback(
		(user: any, authToken: string, ssoAuth?: boolean): UserType => {
			const currentUser = {
				...user,
				userId: user.id,
				full_name: `${user.first_name || "Unknown"} ${user.last_name}`,
				is_email_verified: ssoAuth || Boolean(user.is_verified),
			};

			setUser(currentUser);
			setToken(authToken);
			setIsAuthenticated(true);

			sessionStorage.setItem("feelingz-token", JSON.stringify(authToken));
			sessionStorage.setItem(
				"feelingz-currentUser",
				JSON.stringify(currentUser)
			);

			return currentUser;
		},
		[setToken, setUser]
	);

	const handleLogin = async (
		email: string,
		password: string,
		_?: boolean,
		returnTo?: string
	) => {
		if (!email || !password) return;
		setIsLoadingAuth(true);

		try {
			const res = await authApi.login({ email, password });

			if (!res?.data || res?.status !== 200)
				throw new Error(res?.message || "Error signing in");

			const user = res.data?.user;
			const authToken = res.data?.token;
			const message = "Logged In successfully";

			if (!user) throw new Error("Error signing in");

			setUserSession(
				{ ...user, active_chats: res?.data?.active_chats },
				authToken
			);

			showToast("success", message);
			navigate(returnTo || "/", { replace: true });
		} catch (error: any) {
			// null - request made and it failed
			let message = "Error signing in";
			message = extractErrorMessage(error);

			if (
				message?.includes(
					"Email not verified. Please verify your email before logging in."
				)
			) {
				// navigate("/verify-otp", { state: { email: email, resendOtp: true } });
			} else if (message?.includes("incorrect credentials")) {
				message = "Invalid credentials. Please check your email and password";
			}

			setToken(null);
			setUser(null);
			showToast("error", message);
		} finally {
			setIsLoadingAuth(false);
		}
	};

	const handleGoogleResponse = async (response: any, returnTo?: string) => {
		setIsLoadingAuth(true);
		try {
			// Send the Google ID token to backend
			const res = await axiosBaseUrl.post(`/auth/authenticate`, {
				google_token: response.credential,
			});
			if (res.data?.status !== 200) {
				throw new Error(res?.data?.message || "Authentication failed");
			}

			const user = res.data?.data?.user;
			const authToken = res.data?.data?.token;

			if (user) setUserSession(user, authToken);
			showToast("success", "Successfully logged in with Google!");
			navigate(returnTo || "/", { replace: true });
		} catch (error: any) {
			const message = error?.message || "Failed to authenticate with Google";
			showToast("error", message);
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
			const user = res.data;

			// sessionStorage.setItem("feelingz-tempEmail", JSON.stringify(user?.email));
			const message = res?.message || "User created successfully";
			showToast("success", message);
			navigate("/verify-otp", {
				state: { email: user?.email, userId: user?.id },
			});
		} catch (error: any) {
			let message = error?.message || "Registration failed. Please try again.";

			message = extractErrorMessage(error);
			showToast("error", message);
		} finally {
			setIsLoadingAuth(false);
		}
	};

	const handleVerifyOtp = async (user_id: string, token: number) => {
		if (!token || !user_id) return;
		setIsLoadingAuth(true);

		try {
			const res = await authApi.verifyEmailOtp({ user_id, token });

			if (res?.status !== 200)
				throw new Error(res?.message || "OTP verification failed");

			// const message = res?.data?.message || "OTP verified successfully.";
			const user = res.data?.user;
			const authToken = res.data?.token;

			if (!user) throw new Error("Error signing in");

			setUserSession(user, authToken);
			// showToast("success", message);
			navigate("/user-info", {
				replace: true,
			});
		} catch (error: any) {
			const errorMessage =
				error?.message || "Failed to verify OTP. Please try again.";

			showToast("error", errorMessage);
		} finally {
			setIsLoadingAuth(false);
		}
	};

	const handleResendOtp = async (
		email: string,
		user_id: string,
		options?: { signal?: AbortSignal }
	) => {
		if (!email || !user_id) return;
		try {
			const res = await authApi.resendOtp({ email, user_id }, options?.signal);
			if (res?.status !== 200)
				throw new Error(res?.message || "Failed to resend OTP");

			const message = res?.message || "OTP resent successfully.";
			showToast("success", message);
		} catch (error: any) {
			if (error.name === "AbortError" || error.name === "CanceledError") {
				console.log("OTP resend request canceled");
				return;
			}
			const errorMessage = error?.message || "Failed to resend OTP";
			showToast("error", errorMessage);
		}
	};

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
				"A 6-digit PIN has been sent to your email."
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
		reset_token: string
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
				"Failed to update user information. Please try again."
			);

			showToast("error", message);
		} finally {
			setIsLoadingAuth(false);
		}
	};

	const handleLogout = async () => {
		setIsLoadingAuth(true);
		try {
			await authApi.logout();

			setToken(null);
			setUser(null);
			setIsAuthenticated(false);

			sessionStorage.clear();
			localStorage.clear();

			showToast("success", "Logged out successfully");
			navigate("/signin");
		} catch (error: any) {
			const message = error?.message || "Something went wrong!";
			showToast("error", message, "Please try again.");
		} finally {
			setIsLoadingAuth(false);
		}
	};

	const handleDeleteAccount = async () => {
		try {
			await authApi.deleteAccount();

			setToken(null);
			setUser(null);
			setIsAuthenticated(false);

			sessionStorage.clear();

			showToast("success", "Account deleted successfully");
			navigate("/signin");
		} catch (error: any) {
			const message = error?.message || "Something went wrong!";
			showToast("error", message, "Please try again.");
		}
	};

	const handleVerificationPayment = async (email: string, amount: number) => {
		try {
			const res = await authApi.makePayment({ email, amount });

			if (res?.status !== 200)
				throw new Error(res?.message || "Something went wrong");
			const payment_link = res?.data?.authorization_url;

			if (payment_link && res?.data?.status) {
				window.location.href = payment_link;
			} else {
				showToast("info", "No payment link found");
			}
		} catch (error: any) {
			const message = error?.message || "Payment initiation failed!";
			showToast("error", message, "Please try again.");
		}
	};

	return (
		<AuthContext.Provider
			value={{
				user,
				token,
				isAuthenticated,
				isLoadingAuth,
				handleLogin,
				handleRegister,
				handleVerifyOtp,
				handleResendOtp,
				handleForgotPassword,
				handleVerifyPasswordPin,
				handleResetPassword,
				handleGoogleResponse,
				fetchGoogleAuthUser,
				handleUpdateUserProfile,
				handleVerificationPayment,
				handleDeleteAccount,
				handleLogout,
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
