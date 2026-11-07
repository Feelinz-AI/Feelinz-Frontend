import { PropsWithChildren, useRef, useMemo, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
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
	const navigate = useNavigate();
	const hasRedirected = useRef(false);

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

	// Convert routes to Set for O(1) lookup
	const AUTH_ROUTES_SET = useMemo(
		() => new Set(PROTECTED_ROUTES.map((route) => route.path)),
		[],
	);

	// Memoize route conditions to avoid recalculating
	const routeConfig = useMemo(
		() => PROTECTED_ROUTES.find((route) => route.path === pathname),
		[pathname],
	);

	useEffect(() => {
		if (hasRedirected.current || isCheckingAuth) {
			return;
		}
		const ssoRedirect = sessionStorage.getItem("ssoRedirect");
		const shouldRedirect = ssoRedirect ? JSON.parse(ssoRedirect) : false;

		// Check if the current path requires a redirect
		if (user && AUTH_ROUTES_SET.has(pathname)) {
			if (routeConfig?.shouldRedirect?.(user)) {
				if (shouldRedirect && !isLoadingAuth && pathname !== "/user-info") {
					hasRedirected.current = true;
					sessionStorage.removeItem("ssoRedirect");
					navigate("/user-info", { replace: true });
				} else {
					hasRedirected.current = true;
					navigate("/explore", { replace: true });
				}
			}
		}

		return () => {
			hasRedirected.current = false;
		};
	}, [user, pathname, routeConfig, navigate, isCheckingAuth, isLoadingAuth, AUTH_ROUTES_SET]);

	if (isCheckingAuth) {
		return <FallbackLoader />;
	}

	return children;
}

export default AuthProtectedRoute;
