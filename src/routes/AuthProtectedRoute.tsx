import { PropsWithChildren, useRef, useMemo, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import FallbackLoader from "@/components/fallback/FallbackLoader";

interface RouteCondition {
	path: string;
	shouldRedirect?: (user: Partial<UserType>) => boolean;
}

const PROTECTED_ROUTES: RouteCondition[] = [
	{
		path: "/signin",
		shouldRedirect: (user) => !!user && !!user.is_verified,
	},
	{
		path: "/signup",
		shouldRedirect: (user) => !!user && !!user.paid,
	},
	{ path: "/verify-pin", shouldRedirect: (user) => !!user },
	{ path: "/recover-password", shouldRedirect: (user) => !!user },
	{ path: "/update-password", shouldRedirect: (user) => !!user },
	{ path: "/verify-otp", shouldRedirect: (user) => !!user.is_email_verified },
	{ path: "/payment", shouldRedirect: (user) => !!user.paid },
];

// Convert routes to Set for O(1) lookup
const AUTH_ROUTES_SET = new Set(PROTECTED_ROUTES.map((route) => route.path));

function AuthProtectedRoute({ children }: PropsWithChildren) {
	const { user, isLoadingAuth } = useAuth();
	const { pathname } = useLocation();
	const navigate = useNavigate();
	const hasRedirected = useRef(false);
	const [isLoading, setIsLoading] = useState(true);

	// Memoize route conditions to avoid recalculating
	const routeConfig = useMemo(
		() => PROTECTED_ROUTES.find((route) => route.path === pathname),
		[pathname]
	);

	useEffect(() => {
		// Skip if already redirected or no user data
		if (hasRedirected.current || user === undefined) {
			return;
		}
		const ssoRedirect = localStorage.getItem("ssoRedirect");
		const shouldRedirect = ssoRedirect ? JSON.parse(ssoRedirect) : false;

		// Check if the current path requires a redirect
		if (user && AUTH_ROUTES_SET.has(pathname)) {
			if (routeConfig?.shouldRedirect?.(user)) {
				if (shouldRedirect && !isLoadingAuth && pathname !== "/user-info") {
					hasRedirected.current = true;
					localStorage.removeItem("ssoRedirect");
					navigate("/user-info", { replace: true });
				} else {
					hasRedirected.current = true;
					navigate("/explore", { replace: true });
				}
			}
		}

		setIsLoading(false);

		// Cleanup to prevent stale redirects
		return () => {
			hasRedirected.current = false;
		};
	}, [user, pathname, routeConfig, navigate, routeConfig]);

	// Show loader while user data is loading
	if (user === undefined || isLoading || isLoadingAuth) {
		return <FallbackLoader />;
	}

	return children;
}

export default AuthProtectedRoute;
