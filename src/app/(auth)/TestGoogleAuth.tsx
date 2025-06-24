import { useAuth } from "@/context/AuthContext";
import { showToast } from "@/lib/utils";
import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

function GoogleAuth() {
	const { handleGoogleResponse } = useAuth();
	const [isLoading, setIsLoading] = useState(false);
	const buttonRef = useRef<HTMLDivElement>(null);
	const location = useLocation();
	const returnTo = location.state?.returnTo || "/user-info";
	const navigate = useNavigate();

	const handleGoogleLogin = async () => {
		setIsLoading(true);
		const redirectUri = `${window.location.origin}/auth/google/callback`;
		const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
		const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${clientId}&redirect_uri=${redirectUri}&response_type=code&scope=openid%20email%20profile`;
		window.location.href = authUrl; // Redirect to Google
	};

	useEffect(() => {
		// Check for Google callback
		const urlParams = new URLSearchParams(window.location.search);
		const code = urlParams.get("code");
		if (code) {
			setIsLoading(true);
			handleGoogleResponse({ code }, returnTo)
				.then(() => {
					navigate("/user-info", { replace: true });
				})
				.catch(() => {
					showToast("error", "Authentication failed");
				})
				.finally(() => {
					setIsLoading(false);
				});
		}

		// Render Google Sign-In button
		const script = document.createElement("script");
		script.src = "https://accounts.google.com/gsi/client";
		script.async = true;
		document.body.appendChild(script);

		return () => {
			document.body.removeChild(script);
		};
	}, []);

	return (
		<div className="w-11/12 mx-auto mt-9">
			<div
				ref={buttonRef}
				className={`${isLoading ? "opacity-50 cursor-not-allowed" : ""}`}
				aria-disabled={isLoading}
				onClick={isLoading ? undefined : handleGoogleLogin}
			/>
		</div>
	);
}

export default GoogleAuth;
