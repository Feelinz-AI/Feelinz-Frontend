import FallbackLoader from "@/components/fallback/FallbackLoader";
import { authRoutes } from "@/constants";
import { useAuth } from "@/context/AuthContext";
import { PropsWithChildren, useEffect, useRef, useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";

function ProtectedRoute({ children }: PropsWithChildren) {
	const { user } = useAuth();
	const { pathname } = useLocation();
	const navigate = useNavigate();
	const hasRedirected = useRef(false);
	const [isLoading, setIsLoading] = useState(true);
	const prevUserVerified = useRef<boolean | null>(null);

	const ssoRedirect = localStorage.getItem("ssoRedirect");
	const shouldUserInfoPage = ssoRedirect ? JSON.parse(ssoRedirect) : null;

	useEffect(() => {
		// console.log(
		// 	"PROTECTED RUNNING",
		// 	hasRedirected.current,
		// 	user,
		// 	user && !user.is_verified
		// );

		// Skip if already redirected in this cycle
		if (hasRedirected.current) return;

		// Allow navigation to /user-info without interference
		if (shouldUserInfoPage && user && pathname === "/user-info") {
			setIsLoading(false);
			return;
		}

		// Reset hasRedirected if user or verification state changes
		if (
			user === null ||
			(user && prevUserVerified.current !== !!user.is_verified)
		) {
			hasRedirected.current = false;
		}

		// Update previous verification state
		prevUserVerified.current = user ? !!user.is_verified : null;

		if (user && !user.is_verified) {
			hasRedirected.current = true;
			navigate(authRoutes.VERIFY_OTP, { replace: true });
			return;
		} else if (user && user.paid === false) {
			hasRedirected.current = true;
			navigate(authRoutes.VERIFY_PAYMENT, { replace: true });
			return;
		}
		// } else if (user && user.selfie === null) {
		// 	hasRedirected.current = true;
		// 	navigate(authRoutes.VERIFY_PHOTO, { replace: true });
		// 	return;
		// }

		setIsLoading(false);

		return () => {
			hasRedirected.current = false;
		};
	}, [user, pathname, authRoutes]);

	if (user === undefined || isLoading) {
		return <FallbackLoader />;
	}

	if (user === null) {
		return (
			<Navigate to={authRoutes.LOGIN} replace state={{ returnTo: pathname }} />
		);
	}

	return <>{children}</>;
}

export default ProtectedRoute;
