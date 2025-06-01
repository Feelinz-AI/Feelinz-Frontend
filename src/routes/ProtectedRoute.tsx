import FallbackLoader from "@/components/fallback/FallbackLoader";
import { routes } from "@/constants";
import { useAuth } from "@/context/AuthContext";
import { PropsWithChildren, useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";

function ProtectedRoute({ children }: PropsWithChildren) {
	const { user } = useAuth();
	const navigate = useNavigate();
	const location = useLocation();
	const hasRedirected = useRef(false);

	useEffect(() => {
		if (hasRedirected.current) return;

		if (user === null) {
			hasRedirected.current = true;
			navigate(routes.LOGIN, {
				replace: true,
				state: { returnTo: location.pathname },
			});
		}

		// Optional: Redirect if user needs verification
		if (user && !user.is_verified) {
			hasRedirected.current = true;
			navigate(routes.VERIFY_OTP, { replace: true });
		}

		if (user && user.selfie === null) {
			hasRedirected.current = true;
			navigate(routes.VERIFY_PAYMENT, { replace: true });
		}

		if (user && !user.paid) {
			hasRedirected.current = true;
			navigate(routes.VERIFY_PAYMENT, { replace: true });
		}
	}, [user, location.pathname, navigate]);

	if (user === undefined) {
		return <FallbackLoader />;
	}

	if (user === null) {
		return null; // Prevent children render; redirect is handled
	}

	return <>{children}</>;
}

export default ProtectedRoute;
