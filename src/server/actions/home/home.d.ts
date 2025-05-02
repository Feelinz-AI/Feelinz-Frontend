type HeartUserType = "heart" | "unheart";

interface Profile {
	id: string;
	username: string;
	about: string;
	is_heart: HeartUserType;
	images: string[];
	location: string;
}
