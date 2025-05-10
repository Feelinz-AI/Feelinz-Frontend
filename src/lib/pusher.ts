import Echo from "laravel-echo";
import Pusher from "pusher-js";

window.Pusher = Pusher;

// const echo = new Echo({
// 	broadcaster: "pusher",
// 	key: "6f602a5e9c289c6ed3ed",
// 	cluster: "mt1",
// 	encrypted: true,
// 	authEndpoint: "https://api.qataloog.com/broadcasting/auth", // Ensure this endpoint is correct
// 	auth: {
// 		headers: {
// 			Authorization: `Bearer ${sessionStorage.getItem("feelingz-token")}`, // Assuming you use token-based auth
// 		},
// 	},
// 	forceTLS: true,
// });

const echo = new Echo({
	broadcaster: "pusher",
	key: "qsdyn0n3ca5oqg89dt07",
	wsHost: "localhost",
	wsPort: 8080,
	forceTLS: false, // Set to false for ws://
	enabledTransports: ["ws"], // Use WebSocket only
	protocol: "7",
	client: "js",
	version: "8.4.0",
	flash: false,
	// authEndpoint: "http://localhost:8080/broadcasting/auth", // Adjusted for local dev
	authEndpoint: "https://api.feelinz.app/api/v1/login", // Adjusted for local dev
	auth: {
		headers: {
			Authorization: `Bearer ${sessionStorage.getItem("feelingz-token") || ""}`,
		},
	},
});

export default echo;
