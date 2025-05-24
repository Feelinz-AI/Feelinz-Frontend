import {
	BookmarkOutline,
	DarkMode,
	HelpCircle,
	PersonAdd,
	Settings,
} from "./icons";
import {
	ExpiredIcon,
	LoveIcon,
	NewPostIcon,
	VerifiedBgIcon,
} from "@/constants/icons";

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

export const notifications = [
	{
		id: 1,
		icon: ExpiredIcon,
		description:
			"Hey, your chat session with Agnes has just expired and has been automatically deleted. \n No action required",
		time: "1hr ago",
		date: new Date(),
	},
	{
		id: 2,
		icon: LoveIcon,
		description:
			"Yaaay!! Hassan just accepted you chat request. This could be the beginning of something special. You can now view their full profile and your message can now get through to them. Check out their full profile",
		time: "1hr ago",
		date: new Date(),
	},
	{
		id: 3,
		icon: ExpiredIcon,
		description: "Hey! Your chat with Bayo would expire in 12 hours",
		time: "10mins ago",
		date: new Date(),
	},
	{
		id: 4,
		icon: ExpiredIcon,
		description:
			"A new Home session with Today’s Fabulous Five is ready for you. Go Home",
		time: "2 days ago",
		date: new Date(),
	},
	{
		id: 5,
		icon: NewPostIcon,
		description:
			"Yo! One of your favourite Explore channels has a new post. Check it out",
		time: "10mins ago",
		date: new Date(),
	},
	{
		id: 6,
		icon: LoveIcon,
		description:
			"Boom!!! Mike is interested in learning more about you, and just sent you a chat request. Check him out.",
		time: "10mins ago",
		date: new Date(),
	},
	{
		id: 7,
		icon: LoveIcon,
		description:
			"Boom!!! John is interested in learning more about you, and just sent you a chat request. Check him out.",
		time: "10mins ago",
		date: new Date(),
	},
	{
		id: 8,
		icon: VerifiedBgIcon,
		description:
			"Congrats! Your account has been successfully verified. You would now get a verification badge that lets others know they can feel safe connecting with you",
		time: "3 weeks ago",
		date: new Date(),
	},
];
