import Echo from "laravel-echo";
import Pusher from "pusher-js";
import { getAccessToken } from "./axios";

window.Pusher = Pusher;

Pusher.logToConsole = true;

const echo = new Echo({
	broadcaster: import.meta.env.VITE_BROADCAST_DRIVER || "reverb",
	key: import.meta.env.VITE_REVERB_APP_KEY,
	wsHost: import.meta.env.VITE_REVERB_HOST,
	wsPort: import.meta.env.VITE_REVERB_PORT,
	wssPort: import.meta.env.VITE_REVERB_PORT,
	forceTLS: (import.meta.env.VITE_REVERB_SCHEME ?? "https") === "https",
	enabledTransports: ["ws", "wss"],
	authEndpoint: `${import.meta.env.API_BASE_URL}/api/broadcasting/auth`,
	authorizer: (channel: any) => {
		return {
			authorize: (
				socketId: string,
				callback: (error: any, data: any) => void,
			) => {
				const token = getAccessToken();
				fetch(`${import.meta.env.API_BASE_URL}/api/broadcasting/auth`, {
					method: "POST",
					headers: {
						"Content-Type": "application/json",
						Accept: "application/json",
						Authorization: `Bearer ${token || ""}`,
					},
					body: JSON.stringify({
						socket_id: socketId,
						channel_name: channel.name,
					}),
				})
					.then((response) => response.json())
					.then((data) => callback(null, data))
					.catch((error) => callback(error, null));
			},
		};
	},
});

export default echo;
