import {
	BookmarkOutline,
	DarkMode,
	HelpCircle,
	PersonAdd,
	Settings,
} from "./icons";

export const POSTS = [
	{
		_id: "1",
		text: "Let's build a fullstack WhatsApp clone with NEXT.JS 14 😍",
		img: "/posts/post1.png",
		user: {
			username: "johndoe",
			profileImg: "/avatars/boy1.png",
			fullName: "John Doe",
		},
		comments: [
			{
				_id: "1",
				text: "Nice Tutorial",
				user: {
					username: "janedoe",
					profileImg: "/avatars/girl1.png",
					fullName: "Jane Doe",
				},
			},
		],
		likes: ["6658s891", "6658s892", "6658s893", "6658s894"],
	},
];

export const NotificationData = {
	id: "",
	from: {
		id: "",
		username: "",
		profileImage: "",
	},
	type: "follow",
};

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
		value: "Average",
	},
	{
		label: "Tall",
		value: "Tall",
	},
	{
		label: "Short",
		value: "short",
	},
];

export const sizes = [
	{
		label: "Slim",
		value: "Slim",
	},
	{
		label: "Average",
		value: "Average",
	},
	{
		label: "Chubby",
		value: "Big",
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

	{ label: "Other", value: "other" },
];

export const education_levels = [
	{ label: "High School", value: "high_school" },
	{ label: "Associate", value: "associate" },
	{ label: "Bachelor", value: "bachelor" },
	{ label: "Master", value: "master" },
	{ label: "Doctorate", value: "doctorate" },
	{ label: "Other", value: "other" },
];

export const religions = [
	{ label: "Christianity", value: "christianity" },
	{ label: "Muslim", value: "muslim" },
	{ label: "Other", value: "other" },
];
