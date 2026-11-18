import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { LoaderCircle } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { showToast } from "@/lib/utils";
import CustomIcon from "@/components/reuseables/CustomIcon";
import { Google } from "@/constants/icons";

const GIS_SCRIPT_SRC = "https://accounts.google.com/gsi/client";

function GoogleAuth() {
	const { handleGoogleResponse } = useAuth();
	const [isLoading, setIsLoading] = useState(false);
	const [isGisReady, setIsGisReady] = useState(false);
	const [gisError, setGisError] = useState<string | null>(null);
	const googleButtonRef = useRef<HTMLDivElement | null>(null);
	const containerRef = useRef<HTMLDivElement | null>(null);
	const location = useLocation();
	const returnTo = location.state?.returnTo || "";

	// const handleGoogleLogin = async () => {
	// 	if (isLoading) return;
	// 	setIsLoading(true);
	// 	try {
	// 		const authUrl = await buildGoogleAuthUrl(returnTo);
	// 		window.location.href = authUrl;
	// 	} catch (error: unknown) {
	// 		console.error("Failed to initiate Google OAuth:", error);
	// 		const message =
	// 			error instanceof Error
	// 				? error.message
	// 				: "Failed to initiate Google Sign-In. Please try again.";
	// 		showToast("error", message);
	// 		setIsLoading(false);
	// 	}
	// };

	const onCredentialResponse = useCallback(
		async (response: { credential?: string }) => {
			if (!response?.credential) {
				showToast("error", "Google Sign-In did not return a credential.");
				return;
			}

			setIsLoading(true);
			try {
				await handleGoogleResponse(
					{ credential: response.credential },
					returnTo,
				);
			} catch (error: unknown) {
				console.error("Google Sign-In failed:", error);
				const message =
					error instanceof Error
						? error.message
						: "Failed to complete Google Sign-In. Please try again.";
				showToast("error", message);
			} finally {
				setIsLoading(false);
			}
		},
		[handleGoogleResponse, returnTo],
	);

	useEffect(() => {
		const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
		if (!clientId) {
			setGisError("VITE_GOOGLE_CLIENT_ID is not configured.");
			return;
		}

		let isMounted = true;

		const initializeGis = () => {
			if (!isMounted || !window.google?.accounts?.id) return;

			try {
				window.google.accounts.id.initialize({
					client_id: clientId,
					callback: onCredentialResponse,
					auto_select: false,
					cancel_on_tap_outside: true,
					context: "signin",
				});

				if (googleButtonRef.current) {
					googleButtonRef.current.innerHTML = "";
					const buttonWidth = Math.min(
						containerRef.current?.offsetWidth || 360,
						400,
					);
					window.google.accounts.id.renderButton(googleButtonRef.current, {
						type: "standard",
						theme: "outline",
						size: "large",
						text: "continue_with",
						shape: "rectangular",
						width: buttonWidth,
					});
				}

				setIsGisReady(true);
				setGisError(null);

				window.google.accounts.id.prompt();
			} catch (error: unknown) {
				console.debug("Google Identity Services initialization failed:", error);
				if (isMounted) {
					setGisError("Unable to initialize Google Sign-In.");
				}
			}
		};

		if (window.google?.accounts?.id) {
			initializeGis();
			return () => {
				isMounted = false;
				window.google?.accounts?.id?.cancel?.();
			};
		}

		let script = document.querySelector<HTMLScriptElement>(
			`script[src="${GIS_SCRIPT_SRC}"]`,
		);

		const handleScriptLoad = () => initializeGis();
		const handleScriptError = () => {
			if (isMounted) {
				setGisError("Failed to load Google Sign-In. Please try again.");
			}
		};

		if (!script) {
			script = document.createElement("script");
			script.src = GIS_SCRIPT_SRC;
			script.async = true;
			script.defer = true;
			document.body.appendChild(script);
		}

		script.addEventListener("load", handleScriptLoad);
		script.addEventListener("error", handleScriptError);

		return () => {
			isMounted = false;
			script?.removeEventListener("load", handleScriptLoad);
			script?.removeEventListener("error", handleScriptError);
			window.google?.accounts?.id?.cancel?.();
		};
	}, [onCredentialResponse]);

	const handleGoogleLogin = () => {
		if (isLoading) return;

		if (gisError) {
			showToast("error", gisError);
			return;
		}

		if (!isGisReady || !window.google?.accounts?.id) {
			showToast("info", "Google Sign-In is still loading. Please try again.");
			return;
		}

		try {
			window.google.accounts.id.prompt();
		} catch (error: unknown) {
			console.error("Failed to initiate Google Sign-In:", error);
			const message =
				error instanceof Error
					? error.message
					: "Failed to initiate Google Sign-In. Please try again.";
			showToast("error", message);
		}
	};

	return (
		<div ref={containerRef} className="relative w-11/12 mx-auto mt-6">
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

			<div
				ref={googleButtonRef}
				aria-hidden="true"
				className={`absolute inset-0 flex items-center justify-center overflow-hidden opacity-0 ${
					isLoading || !isGisReady
						? "pointer-events-none"
						: "pointer-events-auto cursor-pointer"
				}`}
			/>
		</div>
	);
}

export default GoogleAuth;
