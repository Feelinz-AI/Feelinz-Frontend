import { PropsWithChildren, useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import FallbackLoader from "@/components/fallback/FallbackLoader";
import { routes } from "@/constants";
import { UserType } from "@/types/api";

// Define User interface with specific properties

// Define route condition interface
interface RouteCondition {
	path: string;
	shouldRedirect: (user: UserType) => boolean;
}

// Define protected routes
const PROTECTED_ROUTES: RouteCondition[] = [
	{
		path: "/verify_photo",
		shouldRedirect: (user) => !!user.is_selfie_verified,
	},
	{
		path: "/verification-fee",
		shouldRedirect: (user) => !!user.is_selfie_verified,
	},
];

// Create a Map for O(1) lookup of route conditions
const ROUTE_CONDITIONS = new Map(
	PROTECTED_ROUTES.map((route) => [route.path, route.shouldRedirect])
);

function RegistrationProtectedRoute({ children }: PropsWithChildren) {
	const { user } = useAuth();
	const { pathname } = useLocation();
	const navigate = useNavigate();
	const hasRedirected = useRef(false);

	useEffect(() => {
		// Skip if already redirected or user data is not available
		if (hasRedirected.current || user === undefined) return;

		// Redirect to login if user is not authenticated
		if (user === null) {
			hasRedirected.current = true;
			navigate(routes.LOGIN, {
				replace: true,
				state: { returnTo: pathname },
			});
			return;
		}

		// Check if the current path is protected and requires a redirect
		const shouldRedirect = ROUTE_CONDITIONS.get(pathname);
		if (shouldRedirect && shouldRedirect(user)) {
			hasRedirected.current = true;
			navigate("/", { replace: true });
		}
	}, [user, pathname, navigate]);

	if (!user) {
		return <FallbackLoader />;
	}

	return <>{children}</>;
}

export default RegistrationProtectedRoute;
