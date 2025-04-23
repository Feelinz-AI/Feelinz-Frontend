import { PropsWithChildren, useEffect, useRef, useMemo } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import FallbackLoader from "@/components/fallback/FallbackLoader";

interface User {
	is_email_verified?: boolean;
	is_selfie_verified?: boolean;
	is_verified?: boolean;
	[key: string]: any;
}

interface RouteCondition {
	path: string;
	shouldRedirect?: (user: User) => boolean;
}

const PROTECTED_ROUTES: RouteCondition[] = [
	{ path: "/signin", shouldRedirect: (user) => !!user },
	{ path: "/signup", shouldRedirect: (user) => !!user },
	{ path: "/verify_pin", shouldRedirect: (user) => !!user },
	{ path: "/recover_password", shouldRedirect: (user) => !!user },
	{ path: "/update_password", shouldRedirect: (user) => !!user },
	{ path: "/verify-otp", shouldRedirect: (user) => !!user.is_verified },
	{
		path: "/verify_photo",
		shouldRedirect: (user) => !!user.is_selfie_verified,
	},
	{
		path: "/verification-fee",
		shouldRedirect: (user) => !!user.is_selfie_verified,
	},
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
			if (routeConfig?.shouldRedirect?.(user as any)) {
				hasRedirected.current = true;
				navigate("/", { replace: true });
			}
		}

		// Cleanup to prevent stale redirects
		return () => {
			hasRedirected.current = false;
		};
	}, [user, pathname, routeConfig]);

	// Show loader while user data is loading
	if (user === undefined) {
		return <FallbackLoader />;
	}

	// If authenticated and on an auth route, show loader to prevent flash
	// if (user && AUTH_ROUTES_SET.has(pathname)) {
	// 	return <FallbackLoader />;
	// }

	return children;
}

export default AuthProtectedRoute;
