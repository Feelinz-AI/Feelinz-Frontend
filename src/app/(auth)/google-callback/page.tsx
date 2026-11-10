import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { showToast } from "@/lib/utils";
import {
	cleanOAuthSession,
	exchangeGoogleCodeForTokens,
	getGoogleRedirectUri,
} from "@/lib/oauth";
import FallbackLoader from "@/components/fallback/FallbackLoader";

function GoogleCallback() {
	const navigate = useNavigate();
	const { handleGoogleResponse } = useAuth();
	const hasHandledRef = useRef(false);

	useEffect(() => {
		if (hasHandledRef.current) return;
		hasHandledRef.current = true;

		const processCallback = async () => {
			try {
				const queryParams = new URLSearchParams(window.location.search);
				const hashParams = new URLSearchParams(
					window.location.hash.startsWith("#")
						? window.location.hash.substring(1)
						: window.location.hash,
				);

				const error = queryParams.get("error") || hashParams.get("error");
				const errorDescription =
					queryParams.get("error_description") ||
					hashParams.get("error_description");

				if (error) {
					cleanOAuthSession();
					if (error === "access_denied" || error === "consent_required") {
						showToast("error", "Google Sign-In was cancelled");
					} else {
						showToast(
							"error",
							errorDescription || error || "Google authentication failed",
						);
					}
					navigate("/signin", { replace: true });
					return;
				}

				const state = queryParams.get("state") || hashParams.get("state");
				const savedState = sessionStorage.getItem("oauth_state");

				if (savedState && state && state !== savedState) {
					cleanOAuthSession();
					showToast("error", "Invalid authentication state. Please try again.");
					navigate("/signin", { replace: true });
					return;
				}

				const returnTo = sessionStorage.getItem("oauth_return_to") || "";
				const idToken =
					hashParams.get("id_token") || queryParams.get("id_token");

				if (idToken) {
					cleanOAuthSession();
					await handleGoogleResponse({ id_token: idToken }, returnTo);
					return;
				}

				const code = queryParams.get("code") || hashParams.get("code");

				if (!code) {
					cleanOAuthSession();
					showToast("error", "No authorization credentials received from Google");
					navigate("/signin", { replace: true });
					return;
				}

				const codeVerifier =
					sessionStorage.getItem("oauth_code_verifier") || "";
				const redirectUri =
					sessionStorage.getItem("oauth_redirect_uri") ||
					getGoogleRedirectUri();

				let exchangedIdToken: string | null = null;

				try {
					const tokenData = await exchangeGoogleCodeForTokens({
						code,
						codeVerifier,
						redirectUri,
					});
					exchangedIdToken = tokenData.id_token;
				} catch (tokenExchangeError: unknown) {
					console.warn(
						"Direct PKCE token exchange failed, attempting fallback:",
						tokenExchangeError,
					);
				}

				cleanOAuthSession();

				if (exchangedIdToken) {
					await handleGoogleResponse(
						{ id_token: exchangedIdToken },
						returnTo,
					);
				} else {
					await handleGoogleResponse({ google_token: code }, returnTo);
				}
			} catch (err: unknown) {
				cleanOAuthSession();
				const message =
					err instanceof Error
						? err.message
						: "Google authentication failed. Please try again.";
				showToast("error", message);
				navigate("/signin", { replace: true });
			}
		};

		processCallback();
	}, [handleGoogleResponse, navigate]);

	return (
		<div className="size-full min-h-[60vh] grid place-items-center">
			<FallbackLoader label="Signing you in with Google..." />
		</div>
	);
}

export default GoogleCallback;
