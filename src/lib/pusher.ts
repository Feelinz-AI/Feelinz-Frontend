import Echo from "laravel-echo";
import Pusher from "pusher-js";

window.Pusher = Pusher;

Pusher.logToConsole = true;

// const echo = new Echo({
// 	broadcaster: "reverb",
// 	key: import.meta.env.VITE_REVERB_APP_KEY,
// 	wsHost: import.meta.env.VITE_REVERB_HOST,
// 	wsPort: import.meta.env.VITE_REVERB_PORT,
// 	wssPort: import.meta.env.VITE_REVERB_PORT,
// 	forceTLS: false, // Set to false for ws://
// 	// forceTLS: (import.meta.env.VITE_REVERB_SCHEME || "https") === "https",
// 	// enabledTransports: ["ws"], // Use WebSocket only
// 	enabledTransports: ["ws", "wss"],
// 	// protocol: "7",
// 	// client: "js",
// 	// version: "8.4.0",
// 	// flash: false,
// 	// authEndpoint: "http://localhost:8080/broadcasting/auth", // Adjusted for local dev
// 	authEndpoint: `${API_DOMAIN}/broadcasting/auth`,
// 	auth: {
// 		headers: {
// 			Authorization: `Bearer ${sessionStorage.getItem("feelingz-token") || ""}`,
// 		},
// 	},
// });

const echo = new Echo({
	broadcaster: "reverb",
	key: import.meta.env.VITE_REVERB_APP_KEY || "qsdyn0n3ca5oqg89dt07",
	wsHost: import.meta.env.VITE_REVERB_HOST || "websockets.feelinz.app",
	wsPort: import.meta.env.VITE_REVERB_PORT || 8080,
	wssPort: import.meta.env.VITE_REVERB_PORT || 8080,
	forceTLS: false,
	enabledTransports: ["ws", "wss"],
	authEndpoint: import.meta.env.VITE_API_URL
		? `${import.meta.env.VITE_API_URL}/broadcasting/auth`
		: "https://api.feelinz.app/broadcasting/auth", // Adjust based on backend URL
	auth: {
		headers: {
			Authorization: `Bearer ${sessionStorage.getItem("token") || ""}`,
		},
	},
});

export default echo;
