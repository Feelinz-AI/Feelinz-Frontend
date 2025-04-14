import {
	BookmarkOutline,
	ChatIcon,
	DarkMode,
	HelpCircle,
	Home,
	MenuIcon,
	PersonAdd,
	SearchIcon,
	Settings,
	UserIcon,
} from "./icons";

export const routes = {
	ROOT: "/",
	LOGIN: "/signin",
	SIGNUP: "/signup",
	VERIFY_OTP: "/verify-otp",
	FORGOT_PASSWORD: "/forgot-password",
	UNAUTH: "/unauthorized",
	DASHBOARD: "/dashboard",
};

export const footerTabs = [
	{
		icon: UserIcon as any,
		value: "profile",
		href: "/profile",
	},
	{
		icon: SearchIcon as any,
		value: "explore",
		href: "/explore",
	},
	{
		icon: Home,
		value: "home",
		href: "/",
	},
	{
		icon: ChatIcon,
		value: "chat",
		href: "/chat",
	},
];

export const sidebarLinks = [
	{
		icon: Home,
		label: "Home",
		href: "/",
		tag: "home",
	},
	{
		icon: SearchIcon,
		label: "Search",
		href: "/explore",
		tag: "explore",
	},

	{
		icon: ChatIcon,
		label: "Chat",
		href: "/chat",
		tag: "chat",
	},
	{
		icon: UserIcon,
		label: "Profile",
		href: "/profile",
		tag: "profile",
	},
	{
		icon: MenuIcon,
		label: "More",
		tag: "more",
	},
];

export const morePopoverList = [
	{
		label: "Help",
		icon: HelpCircle,
	},
	{
		label: "Bookmarks",
		icon: BookmarkOutline,
	},
	{
		label: "Invite a Friend",
		icon: PersonAdd,
	},
	{
		label: "Dark Mode",
		icon: DarkMode,
	},
	{
		label: "Settings",
		icon: Settings,
	},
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

export const heights = [
	{
		label: "Average",
		value: "average",
	},
	{
		label: "Tall",
		value: "tall",
	},
];

export const sizes = [
	{
		label: "Slim",
		value: "slim",
	},
	{
		label: "Chubby",
		value: "chubby",
	},
];

export const faith = [
	{
		label: "Christianity",
		value: "christianity",
	},
	{
		label: "Muslim",
		value: "muslim",
	},
];
