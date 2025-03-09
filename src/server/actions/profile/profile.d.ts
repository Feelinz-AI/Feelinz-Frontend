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
