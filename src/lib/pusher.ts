import Echo from "laravel-echo";
import Pusher from "pusher-js";

window.Pusher = Pusher;

Pusher.logToConsole = true;
// const token = sessionStorage.getItem("feelingz-token") || "";

const echo = new Echo({
	broadcaster: "reverb",
	key: import.meta.env.VITE_REVERB_APP_KEY,
	wsHost: import.meta.env.VITE_REVERB_HOST,
	wsPort: import.meta.env.VITE_REVERB_PORT,
	wssPort: import.meta.env.VITE_REVERB_PORT,
	forceTLS: (import.meta.env.VITE_REVERB_SCHEME ?? "https") === "https",
	enabledTransports: ["ws", "wss"],
	authEndpoint: `${import.meta.env.VITE_API_ENDPOINT}/api/broadcasting/auth`,
	auth: {
		headers: {
			Authorization: `Bearer ${JSON.parse(
				sessionStorage.getItem("feelingz-token") || "{}"
			)}`,
		},
	},
});

// const echo = new Echo({
// 	broadcaster: "reverb",
// 	key: import.meta.env.VITE_REVERB_APP_KEY || "qsdyn0n3ca5oqg89dt07",
// 	wsHost: import.meta.env.VITE_REVERB_HOST || "websockets.feelinz.app",
// 	wsPort: import.meta.env.VITE_REVERB_PORT || 8080,
// 	wssPort: import.meta.env.VITE_REVERB_PORT || 8080,
// 	forceTLS: false,
// 	enabledTransports: ["ws", "wss"],
// 	client: "js",
// 	protocol: "7",
// 	version: "7.0.3",
// 	// version: "8.4.0",
// 	// flash: false,
// 	wsPath: `/app/${
// 		import.meta.env.VITE_REVERB_APP_KEY
// 	}?Authorization=Bearer ${encodeURIComponent(token)}`,
// });
export default echo;
