import FallbackLoader from "@/components/fallback/FallbackLoader";
import { authRoutes } from "@/constants";
import { useAuth } from "@/context/AuthContext";
import { getAccessToken, getRefreshToken } from "@/lib/axios";
import { PropsWithChildren } from "react";
import { Navigate, useLocation } from "react-router-dom";

function ProtectedRoute({ children }: PropsWithChildren) {
	const { user, isCheckingAuth } = useAuth();
	const { pathname } = useLocation();

	const hasToken = Boolean(getAccessToken() || getRefreshToken());
	const checking =
		Boolean(isCheckingAuth) || user === undefined || (hasToken && user === null);

	if (checking) {
		return <FallbackLoader />;
	}

	if (!user) {
		return (
			<Navigate to={authRoutes.LOGIN} replace state={{ returnTo: pathname }} />
		);
	}

	if (!user.is_verified) {
		return <Navigate to={authRoutes.VERIFY_OTP} replace />;
	}

	return <>{children}</>;
}

export default ProtectedRoute;
