import FallbackLoader from "@/components/fallback/FallbackLoader";
import { authRoutes } from "@/constants";
import { useAuth } from "@/context/AuthContext";
import { getAccessToken, getRefreshToken } from "@/lib/axios";
import { PropsWithChildren, useEffect, useRef } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";

function ProtectedRoute({ children }: PropsWithChildren) {
	const { user, isCheckingAuth } = useAuth();
	const { pathname } = useLocation();
	const hasRedirected = useRef(false);
	const navigate = useNavigate();

	const hasToken = Boolean(getAccessToken() || getRefreshToken());
	const checking =
		Boolean(isCheckingAuth) || user === undefined || (hasToken && user === null);

	useEffect(() => {
		if (checking) return;
		if (hasRedirected.current) return;

		if (user && !user.is_verified) {
			hasRedirected.current = true;
			navigate(authRoutes.VERIFY_OTP, { replace: true });
			return;
		}

		return () => {
			hasRedirected.current = false;
		};
	}, [user, pathname, checking, navigate]);

	if (checking) {
		return <FallbackLoader />;
	}

	if (!user) {
		return (
			<Navigate to={authRoutes.LOGIN} replace state={{ returnTo: pathname }} />
		);
	}

	return <>{children}</>;
}

export default ProtectedRoute;
