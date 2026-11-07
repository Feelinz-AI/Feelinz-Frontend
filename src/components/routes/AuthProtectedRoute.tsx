import { PropsWithChildren, useMemo } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { getAccessToken, getRefreshToken } from "@/lib/axios";
import FallbackLoader from "@/components/fallback/FallbackLoader";

interface RouteCondition {
	path: string;
	shouldRedirect?: (user: Partial<UserType>) => boolean;
}

function AuthProtectedRoute({ children }: PropsWithChildren) {
	const { user, isLoadingAuth } = useAuth();
	const { pathname } = useLocation();

	const hasToken = Boolean(getAccessToken() || getRefreshToken());
	const isCheckingAuth =
		isLoadingAuth || user === undefined || (hasToken && user === null);

	const PROTECTED_ROUTES: RouteCondition[] = [
		{
			path: "/signin",
			shouldRedirect: (user) => !!user && !!user.is_verified,
		},
		{
			path: "/signup",
			shouldRedirect: (user) => !!user && !!user.is_verified,
		},
		{ path: "/verify-pin", shouldRedirect: (user) => !!user },
		{ path: "/recover-password", shouldRedirect: (user) => !!user },
		{ path: "/update-password", shouldRedirect: (user) => !!user },
		{ path: "/verify-otp", shouldRedirect: (user) => !!user.is_email_verified },
	];

	const AUTH_ROUTES_SET = useMemo(
		() => new Set(PROTECTED_ROUTES.map((route) => route.path)),
		[],
	);

	const routeConfig = useMemo(
		() => PROTECTED_ROUTES.find((route) => route.path === pathname),
		[pathname],
	);

	if (isCheckingAuth) {
		return <FallbackLoader />;
	}

	if (
		user &&
		AUTH_ROUTES_SET.has(pathname) &&
		routeConfig?.shouldRedirect?.(user)
	) {
		const ssoRedirect =
			typeof window !== "undefined"
				? sessionStorage.getItem("ssoRedirect")
				: null;
		const shouldRedirectSSO = ssoRedirect ? JSON.parse(ssoRedirect) : false;

		if (shouldRedirectSSO && pathname !== "/user-info") {
			sessionStorage.removeItem("ssoRedirect");
			return <Navigate to="/user-info" replace />;
		}

		return <Navigate to="/explore" replace />;
	}

	return children;
}

export default AuthProtectedRoute;
