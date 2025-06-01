import { PropsWithChildren, useRef, useMemo, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import FallbackLoader from "@/components/fallback/FallbackLoader";

interface RouteCondition {
	path: string;
	shouldRedirect?: (user: Partial<UserType>) => boolean;
}

const PROTECTED_ROUTES: RouteCondition[] = [
	{ path: "/signin", shouldRedirect: (user) => !!user },
	{ path: "/signup", shouldRedirect: (user) => !!user },
	{ path: "/verify-pin", shouldRedirect: (user) => !!user },
	{ path: "/recover-password", shouldRedirect: (user) => !!user },
	{ path: "/update-password", shouldRedirect: (user) => !!user },
	{ path: "/verify-otp", shouldRedirect: (user) => !!user.is_email_verified },
	{
		path: "/verify-photo",
		shouldRedirect: (user) => !!user.selfie,
	},
	{ path: "/user-info", shouldRedirect: (_user) => false },
	{ path: "/payment", shouldRedirect: (user) => !!user.paid },
];

// Convert routes to Set for O(1) lookup
const AUTH_ROUTES_SET = new Set(PROTECTED_ROUTES.map((route) => route.path));

function AuthProtectedRoute({ children }: PropsWithChildren) {
	const { user } = useAuth();
	const { pathname } = useLocation();
	const navigate = useNavigate();
	const hasRedirected = useRef(false);

	// Memoize route conditions to avoid recalculating
	const routeConfig = useMemo(
		() => PROTECTED_ROUTES.find((route) => route.path === pathname),
		[pathname]
	);

	useEffect(() => {
		// Skip if already redirected or no user data
		if (hasRedirected.current || user === undefined) return;

		// Reset ref on pathname change to allow future redirects
		hasRedirected.current = false;

		// Check if the current path requires a redirect
		if (user && AUTH_ROUTES_SET.has(pathname)) {
			if (routeConfig?.shouldRedirect?.(user)) {
				hasRedirected.current = true;
				// navigate("/explore", { replace: true });
				navigate("/");
			}
		}

		// Cleanup to prevent stale redirects
		return () => {
			hasRedirected.current = false;
		};
	}, [user, pathname, routeConfig, navigate]);

	// Show loader while user data is loading
	if (user === undefined) {
		return <FallbackLoader />;
	}

	// If authenticated and on an auth route, show loader to prevent flash
	// if (user === undefined && AUTH_ROUTES_SET.has(pathname)) {
	// 	return <FallbackLoader />;
	// }

	return children;
}

export default AuthProtectedRoute;
