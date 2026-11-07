import FallbackLoader from "@/components/fallback/FallbackLoader";
import { authRoutes } from "@/constants";
import { useAuth } from "@/context/AuthContext";
import { getAccessToken, getRefreshToken } from "@/lib/axios";
import { PropsWithChildren, useEffect, useRef } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";

function ProtectedRoute({ children }: PropsWithChildren) {
	const { user, isLoadingAuth } = useAuth();
	const { pathname } = useLocation();
	const hasRedirected = useRef(false);
	const navigate = useNavigate();

	const hasToken = Boolean(getAccessToken() || getRefreshToken());
	const isCheckingAuth =
		isLoadingAuth || user === undefined || (hasToken && user === null);

	useEffect(() => {
		if (isCheckingAuth) return;
		if (hasRedirected.current) return;

		if (user && !user.is_verified) {
			hasRedirected.current = true;
			navigate(authRoutes.VERIFY_OTP, { replace: true });
			return;
		}

		return () => {
			hasRedirected.current = false;
		};
	}, [user, pathname, isCheckingAuth, navigate]);

	if (isCheckingAuth) {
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
