import FallbackLoader from "@/components/fallback/FallbackLoader";
import { routes } from "@/constants";
import { useAuth } from "@/context/AuthContext";
import { PropsWithChildren, useEffect, useRef } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";

function ProtectedRoute({ children }: PropsWithChildren) {
	const { user } = useAuth();
	const navigate = useNavigate();
	const { pathname } = useLocation();
	const hasRedirected = useRef(false);

	useEffect(() => {
		if (hasRedirected.current) return;

		if (user && !user.is_email_verified) {
			hasRedirected.current = true;
			navigate(routes.VERIFY_OTP, { replace: true });
		}
		// else if (user && user.selfie === null) {
		// 	hasRedirected.current = true;
		// 	navigate(routes.VERIFY_PHOTO, { replace: true });
		// } else if (user && user.paid === false) {
		// 	hasRedirected.current = true;
		// 	navigate(routes.VERIFY_PAYMENT, { replace: true });
		// }
	}, [user, pathname]);

	if (user === undefined) {
		return <FallbackLoader />;
	}

	if (user === null) {
		return (
			<Navigate to={routes.LOGIN} replace state={{ returnTo: pathname }} />
		);
	}

	return <>{children}</>;
}

export default ProtectedRoute;
