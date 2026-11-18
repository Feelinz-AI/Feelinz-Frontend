export function generateRandomString(length = 32): string {
	const bytes = new Uint8Array(length);
	window.crypto.getRandomValues(bytes);
	return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

export function generateCodeVerifier(length = 64): string {
	const charset =
		"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-._~";
	const randomBytes = new Uint8Array(length);
	window.crypto.getRandomValues(randomBytes);
	let result = "";
	for (let i = 0; i < length; i++) {
		result += charset[randomBytes[i] % charset.length];
	}
	return result;
}

function base64UrlEncode(buffer: ArrayBuffer | Uint8Array): string {
	const bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
	let binary = "";
	for (let i = 0; i < bytes.byteLength; i++) {
		binary += String.fromCharCode(bytes[i]);
	}
	return btoa(binary)
		.replace(/\+/g, "-")
		.replace(/\//g, "_")
		.replace(/=+$/, "");
}

export async function generateCodeChallenge(verifier: string): Promise<string> {
	const encoder = new TextEncoder();
	const data = encoder.encode(verifier);
	const digest = await window.crypto.subtle.digest("SHA-256", data);
	return base64UrlEncode(digest);
}

export function getGoogleRedirectUri(): string {
	if (typeof window === "undefined") return "";
	return `${window.location.origin}/auth/google/callback`;
}

export function cleanOAuthSession(): void {
	if (typeof window === "undefined") return;
	sessionStorage.removeItem("oauth_state");
	sessionStorage.removeItem("oauth_nonce");
	sessionStorage.removeItem("oauth_code_verifier");
	sessionStorage.removeItem("oauth_redirect_uri");
	sessionStorage.removeItem("oauth_return_to");
}

export async function buildGoogleAuthUrl(returnTo?: string): Promise<string> {
	const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
	if (!clientId) {
		throw new Error("VITE_GOOGLE_CLIENT_ID is not configured");
	}

	const redirectUri = getGoogleRedirectUri();
	const state = generateRandomString(16);
	const nonce = generateRandomString(16);
	const codeVerifier = generateCodeVerifier(64);
	const codeChallenge = await generateCodeChallenge(codeVerifier);

	sessionStorage.setItem("oauth_state", state);
	sessionStorage.setItem("oauth_nonce", nonce);
	sessionStorage.setItem("oauth_code_verifier", codeVerifier);
	sessionStorage.setItem("oauth_redirect_uri", redirectUri);
	if (returnTo) {
		sessionStorage.setItem("oauth_return_to", returnTo);
	} else {
		sessionStorage.removeItem("oauth_return_to");
	}

	const params = new URLSearchParams({
		client_id: clientId,
		redirect_uri: redirectUri,
		// response_type: "code id_token",
		response_type: "code",
		scope: "openid email profile",
		state,
		nonce,
		code_challenge: codeChallenge,
		code_challenge_method: "S256",
		prompt: "select_account",
		// access_type: "offline",
	});

	return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
}

export async function exchangeGoogleCodeForTokens({
	code,
	codeVerifier,
	redirectUri,
}: {
	code: string;
	codeVerifier: string;
	redirectUri: string;
}): Promise<{ id_token: string; access_token?: string }> {
	const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
	if (!clientId) {
		throw new Error("Missing Google Client ID configuration");
	}

	const body = new URLSearchParams({
		client_id: clientId,
		code,
		code_verifier: codeVerifier,
		redirect_uri: redirectUri,
		grant_type: "authorization_code",
	});

	const response = await fetch("https://oauth2.googleapis.com/token", {
		method: "POST",
		headers: {
			"Content-Type": "application/x-www-form-urlencoded",
		},
		body: body.toString(),
	});

	const data = await response.json();

	if (!response.ok || !data.id_token) {
		const errorMsg =
			data.error_description ||
			data.error ||
			"Failed to exchange authorization code";
		throw new Error(errorMsg);
	}

	return data;
}
