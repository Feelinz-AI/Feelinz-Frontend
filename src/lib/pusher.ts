import Echo from "laravel-echo";
import Pusher from "pusher-js";

window.Pusher = Pusher;

const echo = new Echo({
	broadcaster: "pusher",
	key: "6f602a5e9c289c6ed3ed",
	cluster: "mt1",
	encrypted: true,
	authEndpoint: "https://api.qataloog.com/broadcasting/auth", // Ensure this endpoint is correct
	auth: {
		headers: {
			Authorization: `Bearer ${localStorage.getItem("token")}`, // Assuming you use token-based auth
		},
	},
	forceTLS: true,
});

export default echo;
