import { useAuth } from "@/context/AuthContext";
import { showToast } from "@/lib/utils";
import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";

function GoogleAuth() {
	const { handleGoogleResponse } = useAuth();
	const [isLoading, setIsLoading] = useState(false);
	const buttonRef = useRef<HTMLDivElement>(null);
	const location = useLocation();
	const returnTo = location.state?.returnTo || "/user-info";

	const handleGoogleLogin = () => {
		setIsLoading(true);
		try {
			window.google.accounts.id.prompt();
		} catch (error) {
			showToast("error", "Failed to initiate Google Sign-In");
		} finally {
			setIsLoading(false);
		}
	};

	const initializeGoogleSignIn = () => {
		window.google.accounts.id.initialize({
			// client_id: "YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com",
			client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID,

			callback: async (response: { credential: string }) => {
				try {
					await handleGoogleResponse(response, returnTo);
				} catch (error) {
					showToast("error", "Authentication failed");
				} finally {
					setIsLoading(false);
				}
			},
			auto_select: false,
			cancel_on_tap_outside: true,
			context: "signin",
		});

		// Render One Tap UI instead of a button
		window.google.accounts.id.prompt((notification: any) => {
			if (notification.isNotDisplayed() || notification.isSkippedMoment()) {
				// Fallback to button if One Tap fails
				if (buttonRef.current) {
					window.google.accounts.id.renderButton(buttonRef.current, {
						type: "standard",
						theme: "outline",
						size: "medium",
						text: "continue_with",
						shape: "rectangular",
						logo_alignment: "center",
						width: "100%",
					});
				}
			}
		});

		// if (buttonRef.current) {
		// 	window.google.accounts.id.renderButton(buttonRef.current, {
		// 		type: "standard",
		// 		theme: "outline",
		// 		size: "medium",
		// 		text: "signin_with",
		// 		shape: "rectangular",
		// 		logo_alignment: "center",
		// 		width: "100%",
		// 	});
		// }
	};

	useEffect(() => {
		// Load Google Sign-In script
		const script = document.createElement("script");
		script.src = "https://accounts.google.com/gsi/client";
		script.async = true;
		script.onload = initializeGoogleSignIn;
		document.body.appendChild(script);

		return () => {
			document.body.removeChild(script);
		};
	}, []);

	// Handle SSO redirect after user state updates
	// useEffect(() => {
	// 	const ssoRedirect = localStorage.getItem("ssoRedirect");
	// 	const shouldRedirect = ssoRedirect ? JSON.parse(ssoRedirect) : false;

	// 	console.log(
	// 		"GoogleAuth: user=",
	// 		user,
	// 		"shouldRedirect=",
	// 		shouldRedirect,
	// 		"pathname=",
	// 		location.pathname,
	// 		"isLoadingAuth=",
	// 		isLoadingAuth
	// 	);

	// 	if (
	// 		user &&
	// 		shouldRedirect &&
	// 		!isLoadingAuth &&
	// 		location.pathname !== "/user-info"
	// 	) {
	// 		console.log("Navigating to /user-info from GoogleAuth");
	// 		localStorage.removeItem("ssoRedirect"); // Clear flag after use
	// 		navigate("/user-info", { replace: true });
	// 	}
	// }, [user, isLoadingAuth, navigate, location.pathname]);

	return (
		<div className="w-11/12 mx-auto mt-9">
			{/* <div
				onClick={handleGoogleLogin}
				className={`p-3 cursor-pointer text-sm row-flex gap-3 border border-border rounded-lg shadow-sm leading-4 ${
					isLoading ? "opacity-50 cursor-not-allowed" : ""
				}`}
				aria-disabled={isLoading}
			>
				<Google className="size-4" />
				{isLoading ? "Processing..." : "Continue with Google"}
			</div> */}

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

// window.google.accounts.id.renderButton(buttonRef.current, {
// 	type: "standard",
// 	theme: "outline",
// 	// size: "large",
// 	size: "medium",
// 	text: "continue_with",
// 	// text: "signin_with",
// 	shape: "rectangular",
// 	// logo_alignment: "left",
// 	logo_alignment: "center",
// 	width: "100%",
// });
