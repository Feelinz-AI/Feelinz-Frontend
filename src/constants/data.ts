import { BookmarkOutline } from "./icons";

export const DISCOVERY_SESSION_NAME = "Serendipitous Seven";

export const morePopoverList = [
	{
		label: "Bookmarks",
		icon: BookmarkOutline,
	},
	// {
	// 	label: "Dark Mode",
	// 	icon: DarkMode,
	// },
	// {
	// 	label: "Settings",
	// 	icon: Settings,
	// },
	// {
	// 	label: "Subscriptions",
	// 	icon: SubscriptionIcon,
	// },
];

export const genders = [
	{
		label: "Male",
		value: "male",
	},
	{
		label: "Female",
		value: "female",
	},
];

export const zodiac_signs = [
	{ label: "Aries", value: "aries" },
	{ label: "Taurus", value: "taurus" },
	{ label: "Gemini", value: "gemini" },
	{ label: "Cancer", value: "cancer" },

	{ label: "Leo", value: "leo" },
	{ label: "Virgo", value: "virgo" },
	{ label: "Libra", value: "libra" },
	{ label: "Scorpio", value: "scorpio" },

	{ label: "Sagittarius", value: "sagittarius" },
	{ label: "Capricorn", value: "capricorn" },
	{ label: "Aquarius", value: "aquarius" },
	{ label: "Pisces", value: "pisces" },
	{ label: "All of the above", value: "all" },
];

export const location_preference = [
	{ label: "Lagos", value: "lagos" },
	{ label: "Port Harcourt", value: "portharcourt" },
	{ label: "Abuja", value: "abuja" },
	{ label: "Enugu", value: "enugu" },
];

export const religions = [
	{ label: "Christian", value: "christianity" },
	{ label: "Muslim", value: "muslim" },
	{
		label: "Other",
		value: "other",
	},
];

export const religions_preference = [
	...religions,
	{
		label: "All of the above",
		value: "all",
	},
];

export const test_plan = {
	id: 1,
	name: "1 Year",
	slug: "1-year",
	duration_days: 365,
	price: "49.99",
	features: ["full_access"],
	is_active: true,
	created_at: "2025-08-11T17:03:12.000000Z",
	updated_at: "2025-08-11T17:03:12.000000Z",
};

// ---------------------------------------------------
// NOTIFICATIONS
// ---------------------------------------------------
export const mockNotifications: NotificationType[] = [
	{
		id: "notif-000",
		type: "new_chat_request",
		notifiable_type: "App\\Models\\User",
		notifiable_id: "usr-auth-001",
		data: {
			type: "new_chat_request",
			chat_id: "chat-disc-008",
			sender_id: "usr-disc-008",
			sender_name: "Claude",
			message: "Claude would like to know your name.",
			content: "Hello! What is one small thing that made you smile today?",
			article_id: "",
			// sender_avatar:
				// "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=80",
			// sender_occupation: "Architect",
			// status: "pending",
		},
		read_at: null,
		created_at: new Date(Date.now() - 35 * 60 * 1000).toISOString(),
		updated_at: new Date(Date.now() - 35 * 60 * 1000).toISOString(),
	},
	{
		id: "notif-001",
		type: "new_message",
		notifiable_type: "App\\Models\\User",
		notifiable_id: "usr-auth-001",
		data: {
			type: "new_message",
			chat_id: "chat-disc-009",
			sender_id: "usr-disc-009",
			sender_name: "Daniel",
			message: "Daniel sent you a message.",
			content: "Are you free for coffee this weekend in Maitama?",
			article_id: "",
			// sender_avatar:
				// "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=800&q=80",
			// sender_occupation: "Software Engineer",
			// status: "active",
		},
		read_at: null,
		created_at: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
		updated_at: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
	},
	{
		id: "notif-002",
		type: "new_channel_post",
		notifiable_type: "App\\Models\\User",
		notifiable_id: "usr-auth-001",
		data: {
			type: "new_channel_post",
			chat_id: "",
			sender_id: "",
			sender_name: "All The Single Ladies",
			message: "New post in All The Single Ladies.",
			content:
				"The Art of Leaving: Knowing when a connection has run its course.",
			article_id: "art-exp-002",
		},
		read_at: null,
		created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
		updated_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
	},
	{
		id: "notif-003",
		type: "new_chat_request",
		notifiable_type: "App\\Models\\User",
		notifiable_id: "usr-auth-001",
		data: {
			type: "new_chat_request",
			chat_id: "chat-disc-001",
			sender_id: "usr-disc-001",
			sender_name: "Amara",
			message: "Amara requested an introduction.",
			content:
				"Hello Tobi! Noticed your architectural work and human-scale design approach.",
			article_id: "",
			// sender_avatar:
				// "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80",
			// sender_occupation: "Architect",
			// status: "pending",
		},
		read_at: null,
		created_at: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
		updated_at: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
	},
	{
		id: "notif-004",
		type: "new_chat_request_accept",
		notifiable_type: "App\\Models\\User",
		notifiable_id: "usr-auth-001",
		data: {
			type: "new_chat_request_accept",
			chat_id: "chat-disc-007",
			sender_id: "usr-disc-007",
			sender_name: "Teni",
			message: "Teni accepted your chat request.",
			content:
				"You can now message each other. Your 48-hour window has started.",
			article_id: "",
			// sender_avatar:
				// "https://images.unsplash.com/photo-1534751516642-a1af1ef26a56?auto=format&fit=crop&w=800&q=80",
			// sender_occupation: "Creative director",
			// status: "accepted",
		},
		read_at: new Date(Date.now() - 18 * 60 * 60 * 1000).toISOString(),
		created_at: new Date(Date.now() - 18 * 60 * 60 * 1000).toISOString(),
		updated_at: new Date(Date.now() - 18 * 60 * 60 * 1000).toISOString(),
	},
	{
		id: "notif-005",
		type: "new_session",
		notifiable_type: "App\\Models\\User",
		notifiable_id: "usr-auth-001",
		data: {
			type: "new_session",
			chat_id: "",
			sender_id: "",
			sender_name: "Feelinz",
			message: "Your Serendipitous Seven is ready.",
			content: "7 new profiles curated for your 30-second daily session.",
			article_id: "",
		},
		read_at: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
		created_at: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
		updated_at: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
	},
	{
		id: "notif-006",
		type: "verify_account",
		notifiable_type: "App\\Models\\User",
		notifiable_id: "usr-auth-001",
		data: {
			type: "verify_account",
			chat_id: "",
			sender_id: "",
			sender_name: "Feelinz Verification",
			message: "Your profile has been verified.",
			content: "Lifetime verification confirmed. Welcome to Feelinz.",
			article_id: "",
		},
		read_at: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(),
		created_at: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(),
		updated_at: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(),
	},
	{
		id: "notif-007",
		type: "expired_chat",
		notifiable_type: "App\\Models\\User",
		notifiable_id: "usr-auth-001",
		data: {
			type: "expired_chat",
			chat_id: "chat-expired-001",
			sender_id: "usr-disc-003",
			sender_name: "Chioma",
			message: "Conversation with Chioma has ended.",
			content: "The 48-hour window closed. Expired chats cannot be reopened.",
			article_id: "",
		},
		read_at: new Date(Date.now() - 72 * 60 * 60 * 1000).toISOString(),
		created_at: new Date(Date.now() - 72 * 60 * 60 * 1000).toISOString(),
		updated_at: new Date(Date.now() - 72 * 60 * 60 * 1000).toISOString(),
	},
];

export const getStoredNotifications = (): NotificationType[] => {
	if (typeof window === "undefined") return mockNotifications;
	const saved = localStorage.getItem("feelinz_notifications");
	if (saved) {
		try {
			return JSON.parse(saved);
		} catch (error) {
			void error;
		}
	}
	return mockNotifications;
};

export const saveStoredNotifications = (notifications: NotificationType[]) => {
	if (typeof window !== "undefined") {
		localStorage.setItem(
			"feelinz_notifications",
			JSON.stringify(notifications),
		);
		window.dispatchEvent(new Event("feelinz_notifications_updated"));
	}
};

export const getUnreadNotificationsCount = (): number => {
	const notifs = getStoredNotifications();
	return notifs.filter((n) => !n.read_at).length;
};

export const markNotificationAsRead = (id: string) => {
	const notifs = getStoredNotifications();
	const now = new Date().toISOString();
	const updated = notifs.map((n) =>
		n.id === id ? { ...n, read_at: n.read_at || now, updated_at: now } : n,
	);
	saveStoredNotifications(updated);
};

export const markAllNotificationsAsRead = () => {
	const notifs = getStoredNotifications();
	const now = new Date().toISOString();
	const updated = notifs.map((n) => ({
		...n,
		read_at: n.read_at || now,
		updated_at: now,
	}));
	saveStoredNotifications(updated);
};

export const updateNotificationStatus = (
	id: string,
	status: "pending" | "accepted" | "rejected",
) => {
	const notifs = getStoredNotifications();
	const now = new Date().toISOString();
	const updated = notifs.map((n) =>
		n.id === id
			? {
					...n,
					read_at: n.read_at || now,
					updated_at: now,
					data: { ...n.data, status },
				}
			: n,
	);
	saveStoredNotifications(updated);
};

export const deleteStoredNotification = (id: string) => {
	const notifs = getStoredNotifications();
	const updated = notifs.filter((n) => n.id !== id);
	saveStoredNotifications(updated);
};

// ---------------------------------------------------
// USER CHATS
// ---------------------------------------------------
export const mockUserChats: UserChats[] = [
	{
		chat_id: "chat-disc-009",
		other_user: {
			id: "usr-disc-009",
			name: "Daniel Eze",
			first_name: "Daniel",
			occupation: "Software Engineer",
			location: "Lagos, Nigeria",
			avatar:
				"https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=800&q=80",
		},
		last_message: {
			id: 1,
			message: "Are you free for coffee this weekend in Maitama?",
			sender_id: "usr-disc-009",
			type: "text",
			created_at: new Date(Date.now() - 14 * 60 * 60 * 1000).toISOString(),
		},
		status: "active",
		expires_at: new Date(Date.now() + 34 * 60 * 60 * 1000).toISOString(),
		is_consented: true,
		created_at: new Date(Date.now() - 14 * 60 * 60 * 1000).toISOString(),
	},
	{
		chat_id: "chat-disc-010",
		other_user: {
			id: "usr-disc-010",
			name: "Samuel Okafor",
			first_name: "Samuel",
			occupation: "Architectural Photographer",
			location: "Abuja, Nigeria",
			avatar:
				"https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=800&q=80",
		},
		last_message: {
			id: 2,
			message:
				"I took some new perspective shots near the National Mosque today.",
			sender_id: "usr-disc-010",
			type: "text",
			created_at: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
		},
		status: "active",
		expires_at: new Date(Date.now() + 44 * 60 * 60 * 1000).toISOString(),
		is_consented: true,
		created_at: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
	},
];

export const getActiveChats = (): UserChats[] => {
	if (typeof window === "undefined") return mockUserChats;
	const saved = localStorage.getItem("feelinz_user_chats");
	if (saved) {
		try {
			return JSON.parse(saved);
		} catch (error) {
			void error;
		}
	}
	return mockUserChats;
};

export const saveActiveChats = (chats: UserChats[]) => {
	if (typeof window !== "undefined") {
		localStorage.setItem("feelinz_user_chats", JSON.stringify(chats));
		window.dispatchEvent(new Event("feelinz_chats_updated"));
	}
};

export const getStoredChatMessages = (
	chatId: string,
): MessageResponseType[] => {
	if (typeof window !== "undefined") {
		const saved = localStorage.getItem(`feelinz_msgs_${chatId}`);
		if (saved) {
			try {
				return JSON.parse(saved);
			} catch (error) {
				void error;
			}
		}
	}
	return mockChatMessages[chatId || "chat-disc-007"] || [];
};

export const saveStoredChatMessages = (
	chatId: string,
	msgs: MessageResponseType[],
) => {
	if (typeof window !== "undefined") {
		localStorage.setItem(`feelinz_msgs_${chatId}`, JSON.stringify(msgs));
		window.dispatchEvent(new Event("feelinz_msgs_updated"));
	}
};

export const mockChatMessages: Record<string, MessageResponseType[]> = {
	"chat-disc-007": [
		{
			id: 101,
			chat_id: "chat-disc-007",
			message:
				"Hello Somto. I noticed your work as a Creative Director—rare to see someone bridge editorial design and cultural storytelling so effortlessly.",
			sender_id: "usr-auth-001",
			sender: {
				id: "usr-auth-001",
				first_name: "Tobi",
			},
			type: "text",
			created_at: new Date(Date.now() - 19 * 60 * 60 * 1000).toISOString(),
			updated_at: new Date(Date.now() - 19 * 60 * 60 * 1000).toISOString(),
			chat: {
				id: "chat-disc-007",
				user_one: "usr-auth-001",
				user_two: "usr-disc-007",
				status: "active",
				expires_at: new Date(Date.now() + 28 * 60 * 60 * 1000).toISOString(),
				created_at: new Date(Date.now() - 20 * 60 * 60 * 1000).toISOString(),
				updated_at: new Date(Date.now() - 20 * 60 * 60 * 1000).toISOString(),
			},
		},
		{
			id: 102,
			chat_id: "chat-disc-007",
			message:
				"Hello Tobi! Thank you so much. Coming from a Product Architect, that truly means a lot. What kind of spaces or systems do you design?",
			sender_id: "usr-disc-007",
			sender: {
				id: "usr-disc-007",
				first_name: "Somto",
			},
			type: "text",
			created_at: new Date(Date.now() - 16 * 60 * 60 * 1000).toISOString(),
			updated_at: new Date(Date.now() - 16 * 60 * 60 * 1000).toISOString(),
			chat: {
				id: "chat-disc-007",
				user_one: "usr-auth-001",
				user_two: "usr-disc-007",
				status: "active",
				expires_at: new Date(Date.now() + 28 * 60 * 60 * 1000).toISOString(),
				created_at: new Date(Date.now() - 20 * 60 * 60 * 1000).toISOString(),
				updated_at: new Date(Date.now() - 20 * 60 * 60 * 1000).toISOString(),
			},
		},
		{
			id: 103,
			chat_id: "chat-disc-007",
			message:
				"I focus on human-scale spatial design and digital interfaces that respect attention spans. Less noise, more stillness—pretty much why I appreciate Feelinz.",
			sender_id: "usr-auth-001",
			sender: {
				id: "usr-auth-001",
				first_name: "Tobi",
			},
			type: "text",
			created_at: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
			updated_at: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
			chat: {
				id: "chat-disc-007",
				user_one: "usr-auth-001",
				user_two: "usr-disc-007",
				status: "active",
				expires_at: new Date(Date.now() + 28 * 60 * 60 * 1000).toISOString(),
				created_at: new Date(Date.now() - 20 * 60 * 60 * 1000).toISOString(),
				updated_at: new Date(Date.now() - 20 * 60 * 60 * 1000).toISOString(),
			},
		},
		{
			id: 104,
			chat_id: "chat-disc-007",
			message:
				"Couldn't agree more. Modern dating apps usually feel like a noisy casino. Having just two active conversations makes every sentence feel deliberate.",
			sender_id: "usr-disc-007",
			sender: {
				id: "usr-disc-007",
				first_name: "Somto",
			},
			type: "text",
			created_at: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
			updated_at: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
			chat: {
				id: "chat-disc-007",
				user_one: "usr-auth-001",
				user_two: "usr-disc-007",
				status: "active",
				expires_at: new Date(Date.now() + 28 * 60 * 60 * 1000).toISOString(),
				created_at: new Date(Date.now() - 20 * 60 * 60 * 1000).toISOString(),
				updated_at: new Date(Date.now() - 20 * 60 * 60 * 1000).toISOString(),
			},
		},
		{
			id: 105,
			chat_id: "chat-disc-007",
			message:
				"Exactly. You don't have twenty conversations going cold. You actually listen and reply with care.",
			sender_id: "usr-auth-001",
			sender: {
				id: "usr-auth-001",
				first_name: "Tobi",
			},
			type: "text",
			created_at: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
			updated_at: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
			chat: {
				id: "chat-disc-007",
				user_one: "usr-auth-001",
				user_two: "usr-disc-007",
				status: "active",
				expires_at: new Date(Date.now() + 28 * 60 * 60 * 1000).toISOString(),
				created_at: new Date(Date.now() - 20 * 60 * 60 * 1000).toISOString(),
				updated_at: new Date(Date.now() - 20 * 60 * 60 * 1000).toISOString(),
			},
		},
		{
			id: 106,
			chat_id: "chat-disc-007",
			message:
				"I love how intentional Feelinz is with the 48-hour rhythm. Are you free for coffee this weekend in Maitama?",
			sender_id: "usr-disc-007",
			sender: {
				id: "usr-disc-007",
				first_name: "Somto",
			},
			type: "text",
			created_at: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
			updated_at: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
			chat: {
				id: "chat-disc-007",
				user_one: "usr-auth-001",
				user_two: "usr-disc-007",
				status: "active",
				expires_at: new Date(Date.now() + 28 * 60 * 60 * 1000).toISOString(),
				created_at: new Date(Date.now() - 20 * 60 * 60 * 1000).toISOString(),
				updated_at: new Date(Date.now() - 20 * 60 * 60 * 1000).toISOString(),
			},
		},
	],
	"chat-disc-001": [
		{
			id: 201,
			chat_id: "chat-disc-001",
			message:
				"Hello Amara! Always exciting to connect with a fellow architect in Lagos. What projects are currently keeping your sketchbooks full?",
			sender_id: "usr-auth-001",
			sender: {
				id: "usr-auth-001",
				first_name: "Tobi",
			},
			type: "text",
			created_at: new Date(Date.now() - 7 * 60 * 60 * 1000).toISOString(),
			updated_at: new Date(Date.now() - 7 * 60 * 60 * 1000).toISOString(),
			chat: {
				id: "chat-disc-001",
				user_one: "usr-auth-001",
				user_two: "usr-disc-001",
				status: "active",
				expires_at: new Date(Date.now() + 40 * 60 * 60 * 1000).toISOString(),
				created_at: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
				updated_at: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
			},
		},
		{
			id: 202,
			chat_id: "chat-disc-001",
			message:
				"Hi Tobi! Great to meet you. Right now I'm working on a low-energy residential pavilion in Epe using rammed earth and local timber.",
			sender_id: "usr-disc-001",
			sender: {
				id: "usr-disc-001",
				first_name: "Amara",
			},
			type: "text",
			created_at: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
			updated_at: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
			chat: {
				id: "chat-disc-001",
				user_one: "usr-auth-001",
				user_two: "usr-disc-001",
				status: "active",
				expires_at: new Date(Date.now() + 40 * 60 * 60 * 1000).toISOString(),
				created_at: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
				updated_at: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
			},
		},
		{
			id: 203,
			chat_id: "chat-disc-001",
			message:
				"Rammed earth in Epe? That's incredible. Climate-responsive architecture in Nigeria is so underappreciated.",
			sender_id: "usr-auth-001",
			sender: {
				id: "usr-auth-001",
				first_name: "Tobi",
			},
			type: "text",
			created_at: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
			updated_at: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
			chat: {
				id: "chat-disc-001",
				user_one: "usr-auth-001",
				user_two: "usr-disc-001",
				status: "active",
				expires_at: new Date(Date.now() + 40 * 60 * 60 * 1000).toISOString(),
				created_at: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
				updated_at: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
			},
		},
		{
			id: 204,
			chat_id: "chat-disc-001",
			message:
				"It really is! People assume luxury must always mean imported marble and steel. Sustainable local materials age with so much more dignity.",
			sender_id: "usr-disc-001",
			sender: {
				id: "usr-disc-001",
				first_name: "Amara",
			},
			type: "text",
			created_at: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
			updated_at: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
			chat: {
				id: "chat-disc-001",
				user_one: "usr-auth-001",
				user_two: "usr-disc-001",
				status: "active",
				expires_at: new Date(Date.now() + 40 * 60 * 60 * 1000).toISOString(),
				created_at: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
				updated_at: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
			},
		},
		{
			id: 205,
			chat_id: "chat-disc-001",
			message:
				"You have wonderful taste. I'd love to hear more about your pavilion plans over a quiet tea or coffee if you're open to it.",
			sender_id: "usr-auth-001",
			sender: {
				id: "usr-auth-001",
				first_name: "Tobi",
			},
			type: "text",
			created_at: new Date(Date.now() - 90 * 60 * 1000).toISOString(),
			updated_at: new Date(Date.now() - 90 * 60 * 1000).toISOString(),
			chat: {
				id: "chat-disc-001",
				user_one: "usr-auth-001",
				user_two: "usr-disc-001",
				status: "active",
				expires_at: new Date(Date.now() + 40 * 60 * 60 * 1000).toISOString(),
				created_at: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
				updated_at: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
			},
		},
		{
			id: 206,
			chat_id: "chat-disc-001",
			message:
				"That sounds wonderful. Let's do Sunday afternoon at The Jazzhole in Ikoyi.",
			sender_id: "usr-disc-001",
			sender: {
				id: "usr-disc-001",
				first_name: "Amara",
			},
			type: "text",
			created_at: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
			updated_at: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
			chat: {
				id: "chat-disc-001",
				user_one: "usr-auth-001",
				user_two: "usr-disc-001",
				status: "active",
				expires_at: new Date(Date.now() + 40 * 60 * 60 * 1000).toISOString(),
				created_at: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
				updated_at: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
			},
		},
	],
	"chat-disc-008": [
		{
			id: 301,
			chat_id: "chat-disc-008",
			message: "Hello! What is one small thing that made you smile today?",
			sender_id: "usr-disc-008",
			sender: {
				id: "usr-disc-008",
				first_name: "Claude",
			},
			type: "text",
			created_at: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
			updated_at: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
			chat: {
				id: "chat-disc-008",
				user_one: "usr-disc-008",
				user_two: "usr-auth-001",
				status: "active",
				expires_at: new Date(
					Date.now() + (47 * 60 * 60 + 58 * 60 + 27) * 1000,
				).toISOString(),
				created_at: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
				updated_at: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
			},
		},
	],
	"chat-disc-009": [
		{
			id: 401,
			chat_id: "chat-disc-009",
			message: "Are you free for coffee this weekend in Maitama?",
			sender_id: "usr-disc-009",
			sender: {
				id: "usr-disc-009",
				first_name: "Daniel",
			},
			type: "text",
			created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
			updated_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
			chat: {
				id: "chat-disc-009",
				user_one: "usr-disc-009",
				user_two: "usr-auth-001",
				status: "active",
				expires_at: new Date(Date.now() + 34 * 60 * 60 * 1000).toISOString(),
				created_at: new Date(Date.now() - 14 * 60 * 60 * 1000).toISOString(),
				updated_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
			},
		},
	],
};

export const mockDefaultMessages: MessageResponseType[] =
	mockChatMessages["chat-disc-007"];

// ---------------------------------------------------
// USER
// ---------------------------------------------------

export const mockUser: UserType = {
	id: "usr-auth-001",
	first_name: "Claude",
	last_name: "Adeyemi",
	email: "claude.adeyemi@feelinz.ai",
	paid: true,
	phone: "+2348034567890",
	google_id: null,
	avatar:
		"https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=80",
	cover_pic:
		"https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1200&q=80",
	selfie:
		"https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=80",
	bio: "Product architect focused on intentional living and design systems.",
	dob: "1996-04-18",
	gender: "male",
	country: "Nigeria",
	state: "Lagos",
	city: "Victoria Island",
	zodiac: "aries",
	faith: "christianity",
	height: "182cm",
	size: "Athletic",
	education: "B.Sc. Architecture",
	occupation: "Architect",
	role: "user",
	social_id: null,
	social_type: null,
	status: "active",
	is_verified: 1,
	created_at: "2026-01-10T09:00:00.000000Z",
	updated_at: "2026-03-15T14:30:00.000000Z",
	active_chats: 2,
	// roles: [
	// 	{
	// 		id: 2,
	// 		name: "user",
	// 		guard_name: "web",
	// 		created_at: "2026-01-01T00:00:00.000000Z",
	// 		updated_at: "2026-01-01T00:00:00.000000Z",
	// 		pivot: {
	// 			model_type: "App\\Models\\User",
	// 			model_id: "usr-auth-001",
	// 			role_id: 2,
	// 		},
	// 	},
	// ],
	// current_plan: {
	// 	id: 1,
	// 	plan_id: 1,
	// 	name: "Lifetime Verification",
	// 	slug: "1-year",
	// 	duration_days: null,
	// 	price: "1000.00",
	// 	features: ["full_access"],
	// 	is_active: true,
	// 	created_at: "2026-01-10T09:05:00.000000Z",
	// 	updated_at: "2026-01-10T09:05:00.000000Z",
	// },
	user_preference: {
		id: 101,
		user_id: "usr-auth-001",
		min_age: 23,
		max_age: 34,
		height: null,
		size: null,
		country: "Nigeria",
		state: "Lagos",
		city: "Lekki",
		education: null,
		zodiac: "all",
		// location: "Lagos, Nigeria",
		faith: "all",
		is_verified: 1,
		created_at: "2026-01-10T09:10:00.000000Z",
		updated_at: "2026-03-15T14:30:00.000000Z",
	},
	// userId: "usr-auth-001",
	// full_name: "Claude Adeyemi",
	// is_email_verified: true,
	// in_chat: true,
	// chat_id: "chat-disc-007",
	// chats: mockUserChats,
};

// ---------------------------------------------------
// DISCOVERY PROFILES
// ---------------------------------------------------

export const mockDiscoveryProfiles: UserType[] = [
	{
		id: "usr-disc-001",
		first_name: "Amara",
		last_name: "Nwosu",
		email: "amara.nwosu@example.com",
		paid: true,
		phone: "+2348023456701",
		google_id: null,
		avatar:
			"https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80",
		cover_pic:
			"https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80",
		selfie:
			"https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80",
		bio: null,
		dob: "1998-06-12",
		gender: "female",
		country: "Nigeria",
		state: "Lagos",
		city: "Ikoyi",
		zodiac: "gemini",
		faith: "christianity",
		height: "170cm",
		size: "Slim",
		education: "B.Arch. Architecture",
		occupation: "Architect",
		role: "user",
		social_id: null,
		social_type: null,
		status: "active",
		is_verified: 1,
		created_at: "2026-01-12T10:15:00.000000Z",
		updated_at: "2026-03-10T11:20:00.000000Z",
		active_chats: 1,
		// roles: [
		// 	{
		// 		id: 2,
		// 		name: "user",
		// 		guard_name: "web",
		// 		created_at: "2026-01-01T00:00:00.000000Z",
		// 		updated_at: "2026-01-01T00:00:00.000000Z",
		// 		pivot: {
		// 			model_type: "App\\Models\\User",
		// 			model_id: "usr-disc-001",
		// 			role_id: 2,
		// 		},
		// 	},
		// ],
		// current_plan: null,
		user_preference: {
			id: 201,
			user_id: "usr-disc-001",
			min_age: 26,
			max_age: 36,
			height: null,
			size: null,
			country: "Nigeria",
			state: "Lagos",
			city: "Victoria Island",
			education: null,
			zodiac: "all",
			// location: "Lagos, Nigeria",
			faith: "christianity",
			is_verified: 1,
			created_at: "2026-01-12T10:20:00.000000Z",
			updated_at: "2026-03-10T11:20:00.000000Z",
		},
		// userId: "usr-disc-001",
		// full_name: "Amara Nwosu",
		// is_email_verified: true,
		// in_chat: false,
		// chat_id: null,
	},
	{
		id: "usr-disc-002",
		first_name: "Zainab",
		last_name: "Bello",
		email: "zainab.bello@example.com",
		paid: true,
		phone: "+2348034567802",
		google_id: null,
		avatar:
			"https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=800&q=80",
		cover_pic:
			"https://images.unsplash.com/photo-1493246507139-91e8fad9978e?auto=format&fit=crop&w=1200&q=80",
		selfie:
			"https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=800&q=80",
		bio: null,
		dob: "1997-11-04",
		gender: "female",
		country: "Nigeria",
		state: "Lagos",
		city: "Lekki",
		zodiac: "scorpio",
		faith: "muslim",
		height: "168cm",
		size: "Average",
		education: "B.A. Photography",
		occupation: "Photographer",
		role: "user",
		social_id: null,
		social_type: null,
		status: "active",
		is_verified: 1,
		created_at: "2026-01-18T13:40:00.000000Z",
		updated_at: "2026-03-12T16:05:00.000000Z",
		active_chats: 1,
		// roles: [
		// 	{
		// 		id: 2,
		// 		name: "user",
		// 		guard_name: "web",
		// 		created_at: "2026-01-01T00:00:00.000000Z",
		// 		updated_at: "2026-01-01T00:00:00.000000Z",
		// 		pivot: {
		// 			model_type: "App\\Models\\User",
		// 			model_id: "usr-disc-002",
		// 			role_id: 2,
		// 		},
		// 	},
		// ],
		// current_plan: null,
		user_preference: {
			id: 202,
			user_id: "usr-disc-002",
			min_age: 27,
			max_age: 38,
			height: null,
			size: null,
			country: "Nigeria",
			state: "Lagos",
			city: "Lekki",
			education: null,
			zodiac: "all",
			// location: "Lagos, Nigeria",
			faith: "all",
			is_verified: 1,
			created_at: "2026-01-18T13:45:00.000000Z",
			updated_at: "2026-03-12T16:05:00.000000Z",
		},
		// userId: "usr-disc-002",
		// full_name: "Zainab Bello",
		// is_email_verified: true,
		// in_chat: false,
		// chat_id: null,
	},
	{
		id: "usr-disc-003",
		first_name: "Kemi",
		last_name: "Ogunleye",
		email: "kemi.ogunleye@example.com",
		paid: true,
		phone: "+2348055678903",
		google_id: null,
		avatar:
			"https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=800&q=80",
		cover_pic:
			"https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=1200&q=80",
		selfie:
			"https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=800&q=80",
		bio: null,
		dob: "1999-02-19",
		gender: "female",
		country: "Nigeria",
		state: "Lagos",
		city: "Victoria Island",
		zodiac: "pisces",
		faith: "christianity",
		height: "165cm",
		size: "Slim",
		education: "MBBS Medicine & Surgery",
		occupation: "Pediatrician",
		role: "user",
		social_id: null,
		social_type: null,
		status: "active",
		is_verified: 1,
		created_at: "2026-01-22T08:00:00.000000Z",
		updated_at: "2026-03-18T09:45:00.000000Z",
		active_chats: 0,
		// roles: [
		// 	{
		// 		id: 2,
		// 		name: "user",
		// 		guard_name: "web",
		// 		created_at: "2026-01-01T00:00:00.000000Z",
		// 		updated_at: "2026-01-01T00:00:00.000000Z",
		// 		pivot: {
		// 			model_type: "App\\Models\\User",
		// 			model_id: "usr-disc-003",
		// 			role_id: 2,
		// 		},
		// 	},
		// ],
		// current_plan: null,
		user_preference: {
			id: 203,
			user_id: "usr-disc-003",
			min_age: 26,
			max_age: 35,
			height: null,
			size: null,
			country: "Nigeria",
			state: "Lagos",
			city: "Victoria Island",
			education: null,
			zodiac: "taurus",
			// location: "Lagos, Nigeria",
			faith: "christianity",
			is_verified: 1,
			created_at: "2026-01-22T08:05:00.000000Z",
			updated_at: "2026-03-18T09:45:00.000000Z",
		},
		// userId: "usr-disc-003",
		// full_name: "Kemi Ogunleye",
		// is_email_verified: true,
		// in_chat: false,
		// chat_id: null,
	},
	{
		id: "usr-disc-004",
		first_name: "Nneka",
		last_name: "Eze",
		email: "nneka.eze@example.com",
		paid: true,
		phone: "+2348066789004",
		google_id: null,
		avatar:
			"https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&w=800&q=80",
		cover_pic:
			"https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1200&q=80",
		selfie:
			"https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&w=800&q=80",
		bio: null,
		dob: "1995-08-29",
		gender: "female",
		country: "Nigeria",
		state: "Lagos",
		city: "Ikoyi",
		zodiac: "virgo",
		faith: "christianity",
		height: "173cm",
		size: "Athletic",
		education: "M.Sc. Finance",
		occupation: "Investment Analyst",
		role: "user",
		social_id: null,
		social_type: null,
		status: "active",
		is_verified: 1,
		created_at: "2026-02-01T15:10:00.000000Z",
		updated_at: "2026-03-19T12:00:00.000000Z",
		active_chats: 1,
		// roles: [
		// 	{
		// 		id: 2,
		// 		name: "user",
		// 		guard_name: "web",
		// 		created_at: "2026-01-01T00:00:00.000000Z",
		// 		updated_at: "2026-01-01T00:00:00.000000Z",
		// 		pivot: {
		// 			model_type: "App\\Models\\User",
		// 			model_id: "usr-disc-004",
		// 			role_id: 2,
		// 		},
		// 	},
		// ],
		// current_plan: null,
		user_preference: {
			id: 204,
			user_id: "usr-disc-004",
			min_age: 28,
			max_age: 40,
			height: null,
			size: null,
			country: "Nigeria",
			state: "Lagos",
			city: "Ikoyi",
			education: null,
			zodiac: "all",
			// location: "Lagos, Nigeria",
			faith: "christianity",
			is_verified: 1,
			created_at: "2026-02-01T15:15:00.000000Z",
			updated_at: "2026-03-19T12:00:00.000000Z",
		},
		// userId: "usr-disc-004",
		// full_name: "Nneka Eze",
		// is_email_verified: true,
		// in_chat: false,
		// chat_id: null,
	},
	{
		id: "usr-disc-005",
		first_name: "Damilola",
		last_name: "Bakare",
		email: "damilola.bakare@example.com",
		paid: true,
		phone: "+2348077890105",
		google_id: null,
		avatar:
			"https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=800&q=80",
		cover_pic:
			"https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=1200&q=80",
		selfie:
			"https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=800&q=80",
		bio: null,
		dob: "2000-09-25",
		gender: "female",
		country: "Nigeria",
		state: "Lagos",
		city: "Lekki",
		zodiac: "libra",
		faith: "christianity",
		height: "167cm",
		size: "Curvy",
		education: "LL.B. Law",
		occupation: "Corporate Lawyer",
		role: "user",
		social_id: null,
		social_type: null,
		status: "active",
		is_verified: 1,
		created_at: "2026-02-05T11:30:00.000000Z",
		updated_at: "2026-03-21T17:10:00.000000Z",
		active_chats: 0,
		// roles: [
		// 	{
		// 		id: 2,
		// 		name: "user",
		// 		guard_name: "web",
		// 		created_at: "2026-01-01T00:00:00.000000Z",
		// 		updated_at: "2026-01-01T00:00:00.000000Z",
		// 		pivot: {
		// 			model_type: "App\\Models\\User",
		// 			model_id: "usr-disc-005",
		// 			role_id: 2,
		// 		},
		// 	},
		// ],
		// current_plan: null,
		user_preference: {
			id: 205,
			user_id: "usr-disc-005",
			min_age: 25,
			max_age: 35,
			height: null,
			size: null,
			country: "Nigeria",
			state: "Lagos",
			city: "Lekki",
			education: null,
			zodiac: "all",
			// location: "Lagos, Nigeria",
			faith: "all",
			is_verified: 1,
			created_at: "2026-02-05T11:35:00.000000Z",
			updated_at: "2026-03-21T17:10:00.000000Z",
		},
		// userId: "usr-disc-005",
		// full_name: "Damilola Bakare",
		// is_email_verified: true,
		// in_chat: false,
		// chat_id: null,
	},
	{
		id: "usr-disc-006",
		first_name: "Halima",
		last_name: "Danjuma",
		email: "halima.danjuma@example.com",
		paid: true,
		phone: "+2348088901206",
		google_id: null,
		avatar:
			"https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=800&q=80",
		cover_pic:
			"https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80",
		selfie:
			"https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=800&q=80",
		bio: null,
		dob: "1998-01-30",
		gender: "female",
		country: "Nigeria",
		state: "Lagos",
		city: "Victoria Island",
		zodiac: "aquarius",
		faith: "muslim",
		height: "171cm",
		size: "Slim",
		education: "B.Sc. Economics",
		occupation: "Brand Strategist",
		role: "user",
		social_id: null,
		social_type: null,
		status: "active",
		is_verified: 1,
		created_at: "2026-02-10T14:25:00.000000Z",
		updated_at: "2026-03-22T10:50:00.000000Z",
		active_chats: 0,
		// roles: [
		// 	{
		// 		id: 2,
		// 		name: "user",
		// 		guard_name: "web",
		// 		created_at: "2026-01-01T00:00:00.000000Z",
		// 		updated_at: "2026-01-01T00:00:00.000000Z",
		// 		pivot: {
		// 			model_type: "App\\Models\\User",
		// 			model_id: "usr-disc-006",
		// 			role_id: 2,
		// 		},
		// 	},
		// ],
		// current_plan: null,
		user_preference: {
			id: 206,
			user_id: "usr-disc-006",
			min_age: 26,
			max_age: 37,
			height: null,
			size: null,
			country: "Nigeria",
			state: "Lagos",
			city: "Victoria Island",
			education: null,
			zodiac: "all",
			// location: "Lagos, Nigeria",
			faith: "all",
			is_verified: 1,
			created_at: "2026-02-10T14:30:00.000000Z",
			updated_at: "2026-03-22T10:50:00.000000Z",
		},
		// userId: "usr-disc-006",
		// full_name: "Halima Danjuma",
		// is_email_verified: true,
		// in_chat: false,
		// chat_id: null,
	},
	{
		id: "usr-disc-007",
		first_name: "Teni",
		last_name: "Adesina",
		email: "teni.adesina@example.com",
		paid: true,
		phone: "+2348099012307",
		google_id: null,
		avatar:
			"https://images.unsplash.com/photo-1534751516642-a1af1ef26a56?auto=format&fit=crop&w=800&q=80",
		cover_pic:
			"https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&w=1200&q=80",
		selfie:
			"https://images.unsplash.com/photo-1534751516642-a1af1ef26a56?auto=format&fit=crop&w=800&q=80",
		bio: null,
		dob: "1997-07-28",
		gender: "female",
		country: "Nigeria",
		state: "Abuja Federal Capital Territory",
		city: "Maitama",
		zodiac: "leo",
		faith: "other",
		height: "174cm",
		size: "Athletic",
		education: "B.A. Visual Arts",
		occupation: "Creative director",
		role: "user",
		social_id: null,
		social_type: null,
		status: "active",
		is_verified: 1,
		created_at: "2026-02-14T16:45:00.000000Z",
		updated_at: "2026-03-24T18:20:00.000000Z",
		active_chats: 1,
		// roles: [
		// 	{
		// 		id: 2,
		// 		name: "user",
		// 		guard_name: "web",
		// 		created_at: "2026-01-01T00:00:00.000000Z",
		// 		updated_at: "2026-01-01T00:00:00.000000Z",
		// 		pivot: {
		// 			model_type: "App\\Models\\User",
		// 			model_id: "usr-disc-007",
		// 			role_id: 2,
		// 		},
		// 	},
		// ],
		// current_plan: null,
		user_preference: {
			id: 207,
			user_id: "usr-disc-007",
			min_age: 27,
			max_age: 39,
			height: null,
			size: null,
			country: "Nigeria",
			state: "Abuja Federal Capital Territory",
			city: "Maitama",
			education: null,
			zodiac: "all",
			// location: "Abuja, Nigeria",
			faith: "all",
			is_verified: 1,
			created_at: "2026-02-14T16:50:00.000000Z",
			updated_at: "2026-03-24T18:20:00.000000Z",
		},
		// userId: "usr-disc-007",
		// full_name: "Teni Adesina",
		// is_email_verified: true,
		// in_chat: true,
		// chat_id: "chat-disc-007",
	},
	{
		id: "usr-disc-008",
		first_name: "Claude",
		last_name: "Adeyemi",
		email: "claude.adeyemi@feelinz.ai",
		paid: true,
		phone: "+2348034567890",
		google_id: null,
		avatar:
			"https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=80",
		cover_pic:
			"https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1200&q=80",
		selfie:
			"https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=80",
		bio: null,
		dob: "1996-04-18",
		gender: "male",
		country: "Nigeria",
		state: "Lagos",
		city: "Victoria Island",
		zodiac: "aries",
		faith: "christianity",
		height: "182cm",
		size: "Athletic",
		education: "B.Sc. Architecture",
		occupation: "Architect",
		role: "user",
		social_id: null,
		social_type: null,
		status: "active",
		is_verified: 1,
		created_at: "2026-01-10T09:00:00.000000Z",
		updated_at: "2026-03-15T14:30:00.000000Z",
		active_chats: 1,
		// roles: [
		// 	{
		// 		id: 2,
		// 		name: "user",
		// 		guard_name: "web",
		// 		created_at: "2026-01-01T00:00:00.000000Z",
		// 		updated_at: "2026-01-01T00:00:00.000000Z",
		// 		pivot: {
		// 			model_type: "App\\Models\\User",
		// 			model_id: "usr-disc-008",
		// 			role_id: 2,
		// 		},
		// 	},
		// ],
		// current_plan: null,
		user_preference: {
			id: 208,
			user_id: "usr-disc-008",
			min_age: 23,
			max_age: 34,
			height: null,
			size: null,
			country: "Nigeria",
			state: "Lagos",
			city: "Lekki",
			education: null,
			zodiac: "all",
			// location: "Lagos, Nigeria",
			faith: "all",
			is_verified: 1,
			created_at: "2026-01-10T09:10:00.000000Z",
			updated_at: "2026-03-15T14:30:00.000000Z",
		},
		// userId: "usr-disc-008",
		// full_name: "Claude Adeyemi",
		// is_email_verified: true,
		// in_chat: false,
		// chat_id: null,
	},
];

export const mockMaleDiscoveryProfiles: UserType[] = [
	mockDiscoveryProfiles[7],
	{
		id: "usr-disc-009",
		first_name: "Daniel",
		last_name: "Eze",
		email: "daniel.eze@feelinz.ai",
		paid: true,
		phone: "+2348039876543",
		google_id: null,
		avatar:
			"https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=800&q=80",
		cover_pic:
			"https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1200&q=80",
		selfie:
			"https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=800&q=80",
		bio: null,
		dob: "1995-09-20",
		gender: "male",
		country: "Nigeria",
		state: "Lagos",
		city: "Ikoyi",
		zodiac: "virgo",
		faith: "christianity",
		height: "178cm",
		size: "Athletic",
		education: "B.Sc. Computer Science",
		occupation: "Software Engineer",
		role: "user",
		social_id: null,
		social_type: null,
		status: "active",
		is_verified: 1,
		created_at: "2026-01-05T09:00:00.000000Z",
		updated_at: "2026-03-12T14:30:00.000000Z",
		active_chats: 1,
		// roles: [],
		// current_plan: null,
		user_preference: {
			id: 209,
			user_id: "usr-disc-009",
			min_age: 22,
			max_age: 33,
			height: null,
			size: null,
			country: "Nigeria",
			state: "Lagos",
			city: "Ikoyi",
			education: null,
			zodiac: "all",
			// location: "Lagos, Nigeria",
			faith: "all",
			is_verified: 1,
			created_at: "2026-01-05T09:10:00.000000Z",
			updated_at: "2026-03-12T14:30:00.000000Z",
		},
		// userId: "usr-disc-009",
		// full_name: "Daniel Eze",
		// is_email_verified: true,
		// in_chat: false,
		// chat_id: null,
	},
	{
		id: "usr-disc-010",
		first_name: "Samuel",
		last_name: "Okafor",
		email: "samuel.okafor@feelinz.ai",
		paid: true,
		phone: "+2348031122334",
		google_id: null,
		avatar:
			"https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=800&q=80",
		cover_pic:
			"https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1200&q=80",
		selfie:
			"https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=800&q=80",
		bio: null,
		dob: "1994-11-14",
		gender: "male",
		country: "Nigeria",
		state: "Abuja",
		city: "Maitama",
		zodiac: "scorpio",
		faith: "christianity",
		height: "185cm",
		size: "Fit",
		education: "B.A. Fine Art",
		occupation: "Architectural Photographer",
		role: "user",
		social_id: null,
		social_type: null,
		status: "active",
		is_verified: 1,
		created_at: "2026-01-08T11:00:00.000000Z",
		updated_at: "2026-03-14T12:00:00.000000Z",
		active_chats: 0,
		// roles: [],
		// current_plan: null,
		user_preference: {
			id: 210,
			user_id: "usr-disc-010",
			min_age: 23,
			max_age: 32,
			height: null,
			size: null,
			country: "Nigeria",
			state: "Abuja",
			city: "Maitama",
			education: null,
			zodiac: "all",
			// location: "Abuja, Nigeria",
			faith: "all",
			is_verified: 1,
			created_at: "2026-01-08T11:05:00.000000Z",
			updated_at: "2026-03-14T12:00:00.000000Z",
		},
		// userId: "usr-disc-010",
		// full_name: "Samuel Okafor",
		// is_email_verified: true,
		// in_chat: false,
		// chat_id: null,
	},
	{
		id: "usr-disc-011",
		first_name: "Kalu",
		last_name: "Okoro",
		email: "kalu.okoro@feelinz.ai",
		paid: true,
		phone: "+2348035566778",
		google_id: null,
		avatar:
			"https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=800&q=80",
		cover_pic:
			"https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1200&q=80",
		selfie:
			"https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=800&q=80",
		bio: null,
		dob: "1997-03-04",
		gender: "male",
		country: "Nigeria",
		state: "Lagos",
		city: "Lekki Phase 1",
		zodiac: "pisces",
		faith: "christianity",
		height: "180cm",
		size: "Athletic",
		education: "B.Sc. Landscape Architecture",
		occupation: "Landscape Designer",
		role: "user",
		social_id: null,
		social_type: null,
		status: "active",
		is_verified: 1,
		created_at: "2026-01-14T10:00:00.000000Z",
		updated_at: "2026-03-11T16:00:00.000000Z",
		active_chats: 0,
		// roles: [],
		// current_plan: null,
		user_preference: {
			id: 211,
			user_id: "usr-disc-011",
			min_age: 23,
			max_age: 33,
			height: null,
			size: null,
			country: "Nigeria",
			state: "Lagos",
			city: "Lekki",
			education: null,
			zodiac: "all",
			// location: "Lagos, Nigeria",
			faith: "all",
			is_verified: 1,
			created_at: "2026-01-14T10:05:00.000000Z",
			updated_at: "2026-03-11T16:00:00.000000Z",
		},
		// userId: "usr-disc-011",
		// full_name: "Kalu Okoro",
		// is_email_verified: true,
		// in_chat: false,
		// chat_id: null,
	},
	{
		id: "usr-disc-012",
		first_name: "Farouk",
		last_name: "Bello",
		email: "farouk.bello@feelinz.ai",
		paid: true,
		phone: "+2348037788990",
		google_id: null,
		avatar:
			"https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=800&q=80",
		cover_pic:
			"https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1200&q=80",
		selfie:
			"https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=800&q=80",
		bio: null,
		dob: "1993-07-22",
		gender: "male",
		country: "Nigeria",
		state: "Abuja",
		city: "Wuse 2",
		zodiac: "cancer",
		faith: "muslim",
		height: "183cm",
		size: "Slim",
		education: "M.Sc. Product Design",
		occupation: "Industrial Designer",
		role: "user",
		social_id: null,
		social_type: null,
		status: "active",
		is_verified: 1,
		created_at: "2026-01-18T08:30:00.000000Z",
		updated_at: "2026-03-13T10:15:00.000000Z",
		active_chats: 0,
		// roles: [],
		// current_plan: null,
		user_preference: {
			id: 212,
			user_id: "usr-disc-012",
			min_age: 24,
			max_age: 35,
			height: null,
			size: null,
			country: "Nigeria",
			state: "Abuja",
			city: "Wuse",
			education: null,
			zodiac: "all",
			// location: "Abuja, Nigeria",
			faith: "all",
			is_verified: 1,
			created_at: "2026-01-18T08:35:00.000000Z",
			updated_at: "2026-03-13T10:15:00.000000Z",
		},
		// userId: "usr-disc-012",
		// full_name: "Farouk Bello",
		// is_email_verified: true,
		// in_chat: false,
		// chat_id: null,
	},
	{
		id: "usr-disc-013",
		first_name: "Emeka",
		last_name: "Chukwu",
		email: "emeka.chukwu@feelinz.ai",
		paid: true,
		phone: "+2348034455667",
		google_id: null,
		avatar:
			"https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=800&q=80",
		cover_pic:
			"https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1200&q=80",
		selfie:
			"https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=800&q=80",
		bio: null,
		dob: "1996-01-30",
		gender: "male",
		country: "Nigeria",
		state: "Lagos",
		city: "Yaba",
		zodiac: "aquarius",
		faith: "christianity",
		height: "176cm",
		size: "Athletic",
		education: "B.Sc. Audio Production",
		occupation: "Sound Engineer",
		role: "user",
		social_id: null,
		social_type: null,
		status: "active",
		is_verified: 1,
		created_at: "2026-01-20T14:00:00.000000Z",
		updated_at: "2026-03-10T17:45:00.000000Z",
		active_chats: 0,
		// roles: [],
		// current_plan: null,
		user_preference: {
			id: 213,
			user_id: "usr-disc-013",
			min_age: 22,
			max_age: 32,
			height: null,
			size: null,
			country: "Nigeria",
			state: "Lagos",
			city: "Yaba",
			education: null,
			zodiac: "all",
			// location: "Lagos, Nigeria",
			faith: "all",
			is_verified: 1,
			created_at: "2026-01-20T14:05:00.000000Z",
			updated_at: "2026-03-10T17:45:00.000000Z",
		},
		// userId: "usr-disc-013",
		// full_name: "Emeka Chukwu",
		// is_email_verified: true,
		// in_chat: false,
		// chat_id: null,
	},
	{
		id: "usr-disc-014",
		first_name: "Dayo",
		last_name: "Alabi",
		email: "dayo.alabi@feelinz.ai",
		paid: true,
		phone: "+2348032233445",
		google_id: null,
		avatar:
			"https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=800&q=80",
		cover_pic:
			"https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1200&q=80",
		selfie:
			"https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=800&q=80",
		bio: null,
		dob: "1995-05-15",
		gender: "male",
		country: "Nigeria",
		state: "Lagos",
		city: "Victoria Island",
		zodiac: "taurus",
		faith: "christianity",
		height: "181cm",
		size: "Fit",
		education: "B.A. Ceramic Arts",
		occupation: "Ceramicist",
		role: "user",
		social_id: null,
		social_type: null,
		status: "active",
		is_verified: 1,
		created_at: "2026-01-22T12:00:00.000000Z",
		updated_at: "2026-03-12T15:20:00.000000Z",
		active_chats: 0,
		// roles: [],
		// current_plan: null,
		user_preference: {
			id: 214,
			user_id: "usr-disc-014",
			min_age: 23,
			max_age: 34,
			height: null,
			size: null,
			country: "Nigeria",
			state: "Lagos",
			city: "Victoria Island",
			education: null,
			zodiac: "all",
			// location: "Lagos, Nigeria",
			faith: "all",
			is_verified: 1,
			created_at: "2026-01-22T12:05:00.000000Z",
			updated_at: "2026-03-12T15:20:00.000000Z",
		},
		// userId: "usr-disc-014",
		// full_name: "Dayo Alabi",
		// is_email_verified: true,
		// in_chat: false,
		// chat_id: null,
	},
];

// ---------------------------------------------------
// EXPLORE CHANNELS
// ---------------------------------------------------
export const mockChannels: Channel[] = [
	{
		id: 1,
		name: "Intentional Dating",
		image:
			"https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=400&q=80",
		is_favorited: true,
		created_at: "2026-01-01T00:00:00.000000Z",
		updated_at: "2026-01-01T00:00:00.000000Z",
	},
	{
		id: 2,
		name: "Communication & Chemistry",
		image:
			"https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?auto=format&fit=crop&w=400&q=80",
		is_favorited: false,
		created_at: "2026-01-01T00:00:00.000000Z",
		updated_at: "2026-01-01T00:00:00.000000Z",
	},
	{
		id: 3,
		name: "Modern Romance",
		image:
			"https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=400&q=80",
		is_favorited: true,
		created_at: "2026-01-01T00:00:00.000000Z",
		updated_at: "2026-01-01T00:00:00.000000Z",
	},
	{
		id: 4,
		name: "Dating Etiquette",
		image:
			"https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=400&q=80",
		is_favorited: false,
		created_at: "2026-01-01T00:00:00.000000Z",
		updated_at: "2026-01-01T00:00:00.000000Z",
	},
	{
		id: 5,
		name: "All the Single Ladies",
		image:
			"https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80",
		is_favorited: false,
		created_at: "2026-01-01T00:00:00.000000Z",
		updated_at: "2026-01-01T00:00:00.000000Z",
	},
];

export const mockArticles: ArticleType[] = [
	{
		id: "art-exp-000a",
		channel_id: 5,
		title: "If he likes you, must it always look obvious?",
		caption:
			"Interest can be quiet. Confusion should not become a full-time job.",
		content:
			"Interest can be quiet. Confusion should not become a full-time job. Clarity early can save two people weeks of guessing.",
		published_at: "2026-10-28T09:00:00.000000Z",
		created_at: "2026-10-28T09:00:00.000000Z",
		updated_at: "2026-10-28T09:00:00.000000Z",
		channel: {
			id: 5,
			name: "All the Single Ladies",
			image: null,
			created_at: "2026-10-28T09:00:00.000000Z",
			updated_at: "2026-10-28T09:00:00.000000Z",
		},
		reactions: [],
		is_bookmarked: false,
	},
	{
		id: "art-exp-000b",
		channel_id: 5,
		title: "A boundary can sound like rejection and still be kindness.",
		caption: "Clarity early can save two people weeks of guessing.",
		content:
			"A boundary can sound like rejection and still be kindness. Clarity early can save two people weeks of guessing.",
		published_at: "2026-10-28T09:00:00.000000Z",
		created_at: "2026-10-28T09:00:00.000000Z",
		updated_at: "2026-10-28T09:00:00.000000Z",
		channel: {
			id: 5,
			name: "All the Single Ladies",
			image: null,
			created_at: "2026-10-28T09:00:00.000000Z",
			updated_at: "2026-10-28T09:00:00.000000Z",
		},
		reactions: [],
		is_bookmarked: false,
	},
	{
		id: "art-exp-001",
		channel_id: 1,
		title: "The Art of Slow Introductions: Why Less Conversation Is More",
		caption:
			"Dating is better when attention isn't scattered across dozens of dead-end chats.",
		content: `### The Fatigue of Constant Scrolling

In modern dating, more options often translate to less presence. When your inbox is filled with fifteen half-conversations, genuine interest gets diluted into polite pleasantries and abandoned threads.

Feelinz was built on a different premise: **two active conversations at a time**.

#### 1. Deliberate Attention
When your conversational bandwidth is intentionally constrained, each message carries weight. You stop skimming and start reading. You notice how someone phrases their thoughts, the tempo of their replies, and the sincerity behind their words.

#### 2. The 48-Hour Rhythm
Introductions are not meant to linger in limbo for weeks. A finite window creates urgency without anxiety—either a spark warrants taking the conversation into the real world or exchanging numbers, or you let it close gracefully without guilt or ghosting.

#### 3. Moving at Human Speed
Connection doesn't require constant availability; it requires undivided attention when you are present. Step away when you need to, and bring your full self when you return.`,
		image:
			"https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?auto=format&fit=crop&w=1200&q=80",
		published_at: "2026-10-28T09:00:00.000000Z",
		created_at: "2026-10-28T09:00:00.000000Z",
		updated_at: "2026-10-28T09:00:00.000000Z",
		channel: {
			id: 1,
			name: "Intentional Dating",
			image:
				"https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=400&q=80",
			is_favorited: true,
			created_at: "2026-01-01T00:00:00.000000Z",
			updated_at: "2026-01-01T00:00:00.000000Z",
		},
		reactions: [
			{
				id: "rxn-001",
				user_id: "usr-auth-001",
				article_id: "art-exp-001",
				type: "like",
				created_at: "2026-10-29T11:00:00.000000Z",
			},
		],
		is_bookmarked: true,
	},
	{
		id: "art-exp-002",
		channel_id: 2,
		title: "Before You Reply: How Pausing Changes Dating Communication",
		caption:
			"Why taking thirty seconds before hitting send builds deeper emotional resonance.",
		content: `### Speed Isn't Sincerity

Instant messaging taught us to respond instantly, often confusing immediacy with intimacy. But the best conversations are built on contemplation.

#### The Reflexive Response vs. The Considered Thought
When you receive a message that touches on someone's values, career, or family, the reflexive instinct is often to reply with a quick quip or an emoji. 

Try this instead:
- Read the message twice.
- Put your phone face down for one minute.
- Ask yourself what part of their message resonated most.

#### Vulnerability Requires Space
Nobody shares meaningful feelings in a hurried burst between meetings. Giving yourself space to write a thoughtful response signals to the other person that their words matter to you.`,
		image:
			"https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1200&q=80",
		published_at: "2026-10-30T14:30:00.000000Z",
		created_at: "2026-10-30T14:30:00.000000Z",
		updated_at: "2026-10-30T14:30:00.000000Z",
		channel: {
			id: 2,
			name: "Communication & Chemistry",
			image:
				"https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?auto=format&fit=crop&w=400&q=80",
			is_favorited: false,
			created_at: "2026-01-01T00:00:00.000000Z",
			updated_at: "2026-01-01T00:00:00.000000Z",
		},
		reactions: [],
		is_bookmarked: false,
	},
	{
		id: "art-exp-003",
		channel_id: 3,
		title: "What We Look For When Profiles Stay Minimal",
		caption:
			"When there are no 2,000-word bios, attention turns to gestures, tone, and shared reactions.",
		content: `### The Over-Engineered Profile Problem

Traditional dating profiles read like curated resumes. Users polish five witty bullet points, stage six photo angles, and list their favorite sitcoms. By the time a conversation begins, you're talking to a persona rather than a person.

#### What Matters at First Sight?
In Serendipitous Seven, you see an approved portrait and an occupation. That's it.

1. **Curiosity Over Checklist:** You don't filter out someone because they like a genre of music you dislike.
2. **First Impressions Stay Clean:** Without twenty prompts to overanalyze, your intuition guides whether you Cute or Ask Her Name.
3. **Progressive Unfolding:** Getting to know someone should happen in conversation, not on an appraisal sheet.`,
		image:
			"https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=1200&q=80",
		published_at: "2026-11-01T10:15:00.000000Z",
		created_at: "2026-11-01T10:15:00.000000Z",
		updated_at: "2026-11-01T10:15:00.000000Z",
		channel: {
			id: 3,
			name: "Modern Romance",
			image:
				"https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=400&q=80",
			is_favorited: true,
			created_at: "2026-01-01T00:00:00.000000Z",
			updated_at: "2026-01-01T00:00:00.000000Z",
		},
		reactions: [],
		is_bookmarked: true,
	},
	{
		id: "art-exp-004",
		channel_id: 1,
		title: "The Dignity of Moving On: Why Feelinz Has No Swipe-Left",
		caption:
			"Rejection doesn't need to be an active motion. Sometimes stillness is enough.",
		content: `### Non-Selection vs. Active Rejection

In the swipe paradigm, every person you bypass must be violently swiped away into oblivion. It turns human faces into playing cards discarded onto a table.

#### A Quiet Horizon
On Feelinz:
- If someone doesn't pique your interest right now, you simply do nothing.
- You don't dismiss them; their 30 seconds conclude naturally.
- They remain whole, undamaged by an explicit swipe of denial.

Dating culture improves when we strip out gamified cruelty and replace it with quiet discernment.`,
		image:
			"https://images.unsplash.com/photo-1499209974431-9dddcece7f88?auto=format&fit=crop&w=1200&q=80",
		published_at: "2026-11-02T16:00:00.000000Z",
		created_at: "2026-11-02T16:00:00.000000Z",
		updated_at: "2026-11-02T16:00:00.000000Z",
		channel: {
			id: 1,
			name: "Intentional Dating",
			image:
				"https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=400&q=80",
			is_favorited: true,
			created_at: "2026-01-01T00:00:00.000000Z",
			updated_at: "2026-01-01T00:00:00.000000Z",
		},
		reactions: [
			{
				id: "rxn-002",
				user_id: "usr-auth-001",
				article_id: "art-exp-004",
				type: "like",
				created_at: "2026-11-03T08:20:00.000000Z",
			},
		],
		is_bookmarked: true,
	},
	{
		id: "art-exp-005",
		channel_id: 4,
		title: "Navigating the First Call After 48 Hours of Chat",
		caption:
			"How to transition from thoughtful text exchanges into authentic voice conversations.",
		content: `### Moving From Words on Screen to Voice in Ear

The two-day countdown is approaching zero. You've exchanged stories, laughs, and insights. Now comes the moment to step off the app.

#### Setting the Expectation
- Don't ambush with an unexpected video dial.
- Propose a simple 15-minute introductory voice note or phone call.
- Remember: the goal isn't an interview; it's hearing someone's natural cadence and laughter.

Real intimacy begins when digital boundaries yield to genuine human interaction.`,
		image:
			"https://images.unsplash.com/photo-1516726817505-f5ed825624d8?auto=format&fit=crop&w=1200&q=80",
		published_at: "2026-11-04T08:45:00.000000Z",
		created_at: "2026-11-04T08:45:00.000000Z",
		updated_at: "2026-11-04T08:45:00.000000Z",
		channel: {
			id: 4,
			name: "Dating Etiquette",
			image:
				"https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=400&q=80",
			is_favorited: false,
			created_at: "2026-01-01T00:00:00.000000Z",
			updated_at: "2026-01-01T00:00:00.000000Z",
		},
		reactions: [],
		is_bookmarked: false,
	},
];

export const mockPaginatedArticles: PaginatedResponse = {
	message: "Articles fetched successfully",
	status: 200,
	data: {
		current_page: 1,
		data: mockArticles,
		first_page_url: "https://api.feelinz.site/explore?page=1",
		from: 1,
		last_page: 1,
		last_page_url: "https://api.feelinz.site/explore?page=1",
		links: [
			{ url: null, label: "&laquo; Previous", active: false },
			{
				url: "https://api.feelinz.site/explore?page=1",
				label: "1",
				active: true,
			},
			{ url: null, label: "Next &raquo;", active: false },
		],
		next_page_url: null,
		path: "https://api.feelinz.site/explore",
		per_page: 15,
		prev_page_url: null,
		to: mockArticles.length,
		total: mockArticles.length,
	},
};

// ---------------------------------------------------
// BOOKMARKS
// ---------------------------------------------------

export const mockBookmarks: BookmarkItemType[] = mockArticles
	.filter((art) => art.is_bookmarked)
	.map((art) => ({
		id: `bm-${art.id}`,
		article_id: art.id,
		user_id: "usr-auth-001",
		created_at: art.created_at,
		article: {
			...art,
			is_bookmarked: true,
		},
	}));

export const getStoredBookmarks = (): BookmarkItemType[] => {
	if (typeof window === "undefined") return mockBookmarks;
	const saved = localStorage.getItem("feelinz_bookmarks");
	if (saved) {
		try {
			const parsed = JSON.parse(saved);
			if (Array.isArray(parsed)) return parsed;
		} catch (error) {
			void error;
		}
	}
	return mockBookmarks;
};

export const saveStoredBookmarks = (bookmarks: BookmarkItemType[]) => {
	if (typeof window !== "undefined") {
		localStorage.setItem("feelinz_bookmarks", JSON.stringify(bookmarks));
		window.dispatchEvent(new Event("feelinz_bookmarks_updated"));
	}
};

export const addStoredBookmark = (article: ArticleType) => {
	const current = getStoredBookmarks();
	const exists = current.some(
		(b) =>
			String(b.article_id) === String(article.id) ||
			String(b.article?.id) === String(article.id),
	);
	if (!exists) {
		const newBookmark: BookmarkItemType = {
			id: `bm-${article.id}`,
			article_id: String(article.id),
			user_id: "usr-auth-001",
			created_at: new Date().toISOString(),
			article: {
				...article,
				is_bookmarked: true,
			},
		};
		saveStoredBookmarks([newBookmark, ...current]);
	}
};

export const removeStoredBookmark = (articleId: string) => {
	const current = getStoredBookmarks();
	const updated = current.filter(
		(b) =>
			String(b.article_id) !== String(articleId) &&
			String(b.article?.id) !== String(articleId),
	);
	saveStoredBookmarks(updated);
};

// ---------------------------------------------------
// USER PROFILE
// ---------------------------------------------------
export const mockUserMedia: MediaType[] = [
	{
		id: "med-auth-001",
		user_id: "usr-auth-001",
		type: "Media",
		path: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=80",
		mime_type: "image/jpeg",
		size: 1245000,
		tag: "profile",
		created_at: "2026-02-14T11:20:00.000000Z",
		updated_at: "2026-02-14T11:20:00.000000Z",
		user: mockUser,
	},
	{
		id: "med-auth-002",
		user_id: "usr-auth-001",
		type: "Media",
		path: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1000&q=80",
		mime_type: "image/jpeg",
		size: 2180000,
		tag: "gallery",
		created_at: "2026-02-18T14:10:00.000000Z",
		updated_at: "2026-02-18T14:10:00.000000Z",
		user: mockUser,
	},
	{
		id: "med-auth-003",
		user_id: "usr-auth-001",
		type: "Media",
		path: "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1000&q=80",
		mime_type: "image/jpeg",
		size: 1890000,
		tag: "gallery",
		created_at: "2026-02-22T09:30:00.000000Z",
		updated_at: "2026-02-22T09:30:00.000000Z",
		user: mockUser,
	},
	{
		id: "med-auth-004",
		user_id: "usr-auth-001",
		type: "Media",
		path: "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1200&q=80",
		mime_type: "image/jpeg",
		size: 2450000,
		tag: "cover",
		created_at: "2026-02-28T16:45:00.000000Z",
		updated_at: "2026-02-28T16:45:00.000000Z",
		user: mockUser,
	},
	{
		id: "med-auth-005",
		user_id: "usr-auth-001",
		type: "Media",
		path: "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=1000&q=80",
		mime_type: "image/jpeg",
		size: 1520000,
		tag: "gallery",
		created_at: "2026-03-05T08:15:00.000000Z",
		updated_at: "2026-03-05T08:15:00.000000Z",
		user: mockUser,
	},
	{
		id: "med-auth-006",
		user_id: "usr-auth-001",
		type: "Media",
		path: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=800&q=80",
		mime_type: "image/jpeg",
		size: 1380000,
		tag: "gallery",
		created_at: "2026-03-12T17:00:00.000000Z",
		updated_at: "2026-03-12T17:00:00.000000Z",
		user: mockUser,
	},
];

export const mockUserReactions: ReactionType[] = [
	{
		id: "react-auth-001",
		channel_image:
			"https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=800&q=80",
		user_id: "usr-auth-001",
		article_id: "art-exp-000a",
		type: "like",
		created_at: "2026-03-10T14:00:00.000000Z",
		updated_at: "2026-03-10T14:00:00.000000Z",
		user: mockUser,
		article: mockArticles[0],
	},
	{
		id: "react-auth-002",
		channel_image:
			"https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=800&q=80",
		user_id: "usr-auth-001",
		article_id: "art-exp-000b",
		type: "like",
		created_at: "2026-03-12T18:30:00.000000Z",
		updated_at: "2026-03-12T18:30:00.000000Z",
		user: mockUser,
		article: mockArticles[1],
	},
	{
		id: "react-auth-003",
		channel_image:
			"https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=800&q=80",
		user_id: "usr-auth-001",
		article_id: "art-exp-001",
		type: "like",
		created_at: "2026-03-13T11:15:00.000000Z",
		updated_at: "2026-03-13T11:15:00.000000Z",
		user: mockUser,
		article: mockArticles[2],
	},
	{
		id: "react-auth-004",
		channel_image:
			"https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=800&q=80",
		user_id: "usr-auth-001",
		article_id: "art-exp-002",
		type: "unlike",
		created_at: "2026-03-14T09:45:00.000000Z",
		updated_at: "2026-03-14T09:45:00.000000Z",
		user: mockUser,
		article: mockArticles[3],
	},
	{
		id: "react-auth-005",
		channel_image:
			"https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&w=800&q=80",
		user_id: "usr-auth-001",
		article_id: "art-exp-004",
		type: "like",
		created_at: "2026-03-15T16:20:00.000000Z",
		updated_at: "2026-03-15T16:20:00.000000Z",
		user: mockUser,
		article: mockArticles[5],
	},
];

// ---------------------------------------------------
// PUBLIC VIEW
// ---------------------------------------------------

export const defaultMockViews: PublicViewItem[] = mockUserReactions.map(
	(reaction) => ({
		id: String(reaction.id),
		type: reaction.type === "unlike" ? "disliked" : "liked",
		channelName: reaction.article?.channel?.name || "General",
		title: reaction.article?.title || "",
		caption:
			reaction.article?.caption ||
			(reaction.article?.content
				? reaction.article.content.slice(0, 110) + "..."
				: ""),
	}),
);

export const getHiddenReactionIds = (): string[] => {
	try {
		const stored = localStorage.getItem("feelinz_hidden_reactions");
		return stored ? JSON.parse(stored) : [];
	} catch {
		return [];
	}
};

export const toggleHideReaction = (reactionId: string): boolean => {
	try {
		const hidden = getHiddenReactionIds();
		const isCurrentlyHidden = hidden.includes(reactionId);
		const updated = isCurrentlyHidden
			? hidden.filter((id) => id !== reactionId)
			: [...hidden, reactionId];
		localStorage.setItem("feelinz_hidden_reactions", JSON.stringify(updated));
		window.dispatchEvent(new Event("feelinz_reactions_updated"));
		return !isCurrentlyHidden;
	} catch {
		return false;
	}
};

export const mockPaginatedReactions = {
	message: "User reactions fetched successfully",
	status: 200,
	data: {
		current_page: 1,
		data: mockUserReactions,
		first_page_url: "https://api.feelinz.site/user/reactions?page=1",
		from: 1,
		last_page: 1,
		last_page_url: "https://api.feelinz.site/user/reactions?page=1",
		links: [
			{ url: null, label: "&laquo; Previous", active: false },
			{
				url: "https://api.feelinz.site/user/reactions?page=1",
				label: "1",
				active: true,
			},
			{ url: null, label: "Next &raquo;", active: false },
		],
		next_page_url: null,
		path: "https://api.feelinz.site/user/reactions",
		per_page: 10,
		prev_page_url: null,
		to: mockUserReactions.length,
		total: mockUserReactions.length,
	},
};

// 	{
// 		id: "u_a80ba568",
// 		first_name: "Tunde",
// 		gender: "MAN",
// 		state: "Lagos",
// 		faith: null,
// 	},
