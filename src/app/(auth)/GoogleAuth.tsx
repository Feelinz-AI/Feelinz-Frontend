import { useAuth } from "@/context/AuthContext";
import { showToast } from "@/lib/utils";
import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { buildGoogleAuthUrl } from "@/lib/oauth";
import CustomIcon from "@/components/reuseables/CustomIcon";
import { Google } from "@/constants/icons";
import { LoaderCircle } from "lucide-react";

function GoogleAuth() {
	const { handleGoogleResponse } = useAuth();
	const [isLoading, setIsLoading] = useState(false);
	const location = useLocation();
	const returnTo = location.state?.returnTo || "";

	const handleGoogleLogin = async () => {
		if (isLoading) return;
		setIsLoading(true);
		try {
			const authUrl = await buildGoogleAuthUrl(returnTo);
			window.location.href = authUrl;
		} catch (error: unknown) {
			console.error("Failed to initiate Google OAuth:", error);
			const message =
				error instanceof Error
					? error.message
					: "Failed to initiate Google Sign-In. Please try again.";
			showToast("error", message);
			setIsLoading(false);
		}
	};

	useEffect(() => {
		const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
		if (!clientId) return;

		const initializeGis = () => {
			if (!window.google?.accounts?.id) return;
			try {
				window.google.accounts.id.initialize({
					client_id: clientId,
					callback: async (response: { credential: string }) => {
						try {
							setIsLoading(true);
							await handleGoogleResponse(response, returnTo);
						} catch (error) {
							void error;
						} finally {
							setIsLoading(false);
						}
					},
					auto_select: false,
					cancel_on_tap_outside: true,
					context: "signin",
				});

				window.google.accounts.id.prompt();
			} catch (err) {
				console.debug("Google One Tap prompt skipped:", err);
			}
		};

		if (window.google?.accounts?.id) {
			initializeGis();
			return;
		}

		const script = document.createElement("script");
		script.src = "https://accounts.google.com/gsi/client";
		script.async = true;
		script.defer = true;
		script.onload = initializeGis;
		document.body.appendChild(script);

		return () => {
			if (script.parentNode) {
				script.parentNode.removeChild(script);
			}
		};
	}, [handleGoogleResponse, returnTo]);

	return (
		<div className="w-11/12 mx-auto mt-6">
			<button
				type="button"
				onClick={handleGoogleLogin}
				disabled={isLoading}
				className="w-full row-flex gap-3 rounded-lg border border-border bg-card py-2.5 px-4 text-sm font-medium text-foreground shadow-sm transition hover:bg-muted/40 active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed"
			>
				{isLoading ? (
					<LoaderCircle className="size-4 animate-spin text-foreground" />
				) : (
					<CustomIcon icon={Google} iconSize="sm" className="size-4" />
				)}
				<span>Continue with Google</span>
			</button>
		</div>
	);
}

export default GoogleAuth;
