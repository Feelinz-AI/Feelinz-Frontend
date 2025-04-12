interface CreateMediaParams {
	file: File;
	type: "media";
}

interface PostSelfieParams {
	file: File;
	type: "selfie" | "profile";
}

interface UpdateUserParams {
	first_name: string;
	last_name: string;
	dob: string;
	gender: string;
}

interface UpdateAllUserProfileParams {
	first_name: string;
	last_name: string;
	email: string;
	dob: string;
	gender: string;
	country: string;
	state: string;
	city: string;
	zodiac: string;
	faith: string;
	height: string;
	size: string;
	education: string;
	occupation: string;
}
