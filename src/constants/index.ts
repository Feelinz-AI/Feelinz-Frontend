import { StylesConfig } from "react-select";
import { ChatIcon, Home, MenuIcon, SearchIcon, UserIcon } from "./icons";
import { Settings } from "lucide-react";

export const authRoutes = {
	ROOT: "/",
	LOGIN: "/signin",
	SIGNUP: "/signup",
	VERIFY_OTP: "/verify-otp",
	VERIFY_PHOTO: "/verify-photo",
	VERIFY_PASSWORD_PIN: "/verify-pin",
	RECOVER_PASSWORD: "/recover-password",
	UPDATE_PASSWORD: "/update-password",
	UPDATE_USER_INFO: "/user-info",
	VERIFY_PAYMENT: "/payment",
	DASHBOARD: "/dashboard",
	GOOGLE_CALLBACK: "/auth/google/callback",
};

export const footerTabs = [
	{
		icon: Home,
		value: "home",
		href: "/home",
	},
	{
		icon: SearchIcon as any,
		value: "explore",
		href: "/explore",
	},
	{
		icon: ChatIcon,
		value: "chat",
		href: "/chat",
	},
	{
		icon: UserIcon as any,
		value: "profile",
		href: "/profile",
	},
];

export const sidebarLinks = [
	{
		icon: Home,
		label: "Serendipity",
		href: "/home",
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
		icon: Settings,
		label: "Settings",
		href: "/settings",
		tag: "settings",
	},
	{
		icon: MenuIcon,
		label: "More",
		tag: "more",
	},
];

interface OptionType {
	label: string;
	value: string;
	[key: string]: any;
}

export const MAX_FILE_SIZE = 10;
export const MAX_FILE_SIZE_MB = MAX_FILE_SIZE * 1024 * 1024; // 10MB
export const validImageTypes = ["image/png", "image/jpeg", "image/jpg"];

export const selectStyles: StylesConfig<OptionType, false> = {
	control: (baseStyles) => ({
		...baseStyles,
		borderColor: "var(--border)",
		boxShadow: "none",
		"&:hover": {
			borderColor: "var(--border)",
		},
	}),
	menuList: (baseStyles) => ({
		...baseStyles,
		paddingInline: "4px",
		minHeight: "120px",
		maxHeight: "400px",
		overflow: "hidden auto",
	}),
	option: (baseStyles, state) => ({
		...baseStyles,
		backgroundColor: state.isFocused
			? "var(--accent)"
			: state.isSelected
				? "var(--secondary)"
				: "transparent",
		color: state.isFocused
			? "var(--accent-foreground)"
			: state.isSelected
				? "var(--secondary-foreground)"
				: "var(--foreground)",
		"&:active": {
			backgroundColor: "var(--accent)",
		},

		borderRadius: "5px",
		marginBlock: "3px",
		cursor: "pointer",
	}),
};
