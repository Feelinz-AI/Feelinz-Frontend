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
	const { user, isCheckingAuth } = useAuth();
	const { pathname } = useLocation();

	const hasToken = Boolean(getAccessToken() || getRefreshToken());
	const checking =
		Boolean(isCheckingAuth) ||
		user === undefined ||
		(hasToken && user === null);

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
		{ path: "/verify-otp", shouldRedirect: (user) => !!user.is_verified },
	];

	const AUTH_ROUTES_SET = useMemo(
		() => new Set(PROTECTED_ROUTES.map((route) => route.path)),
		[],
	);

	const routeConfig = useMemo(
		() => PROTECTED_ROUTES.find((route) => route.path === pathname),
		[pathname],
	);

	if (checking) {
		return <FallbackLoader />;
	}

	if (
		user &&
		AUTH_ROUTES_SET.has(pathname) &&
		routeConfig?.shouldRedirect?.(user)
	) {
		const hasCompletedProfile = Boolean(
			user?.first_name && user?.gender && user?.dob,
		);

		return (
			<Navigate to={hasCompletedProfile ? "/explore" : "/user-info"} replace />
		);
	}

	return children;
}

export default AuthProtectedRoute;
