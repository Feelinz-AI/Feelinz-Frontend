import { PropsWithChildren, useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import FallbackLoader from "@/components/fallback/FallbackLoader";

function AuthProtectedRoute({ children }: PropsWithChildren) {
	const { user, isLoadingAuth } = useAuth();
	const { pathname } = useLocation();
	const navigate = useNavigate();
	const hasRedirected = useRef(false);

	useEffect(() => {
		if (hasRedirected.current) return;

		if (user && pathname === "/signin") {
			hasRedirected.current = true;
			navigate("/", { replace: true });
		}
	}, [user, pathname, navigate]);

	if (user === undefined || isLoadingAuth) {
		return <FallbackLoader />;
	}

	if (user && pathname === "/signin") {
		return null; // Prevent SignIn render; redirect is handled
	}

	return children;
}

export default AuthProtectedRoute;
