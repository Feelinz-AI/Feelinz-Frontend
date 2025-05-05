export {};

declare global {
	interface Window {
		Pusher: typeof Pusher;
	}
}

interface GoogleButtonConfig {
	type?: "standard" | "icon";
	theme?: "outline" | "filled_blue" | "filled_black";
	size?: "large" | "medium" | "small";
	text?: "signin_with" | "signup_with" | "continue_with" | "signin";
	shape?: "rectangular" | "pill" | "circle" | "square";
	logo_alignment?: "left" | "center";
	width?: number;
	locale?: string;
}

interface GoogleAccounts {
	id: {
		initialize: (config: {
			client_id: string;
			callback: (response: { credential: string }) => void;
			auto_select?: boolean;
		}) => void;
		prompt: () => void;
		renderButton: (element: HTMLElement, config: GoogleButtonConfig) => void;
	};
}

declare global {
	interface Window {
		google: any;
	}
}
