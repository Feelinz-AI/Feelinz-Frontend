interface CreateMediaParams {
	file: File;
	type: "Media" | "Profile" | "Selfie";
}

type UpdateMediaParams = CreateMediaParams & { media_id: string };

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

interface UserProfileType {
	id: string;
	first_name: string;
	last_name: string;
	email: string;
	phone: string | null;
	avatar: string | null;
	cover_image: string | null;
	selfie: string | null;
	bio: string | null;
	dob: string; // ISO date string (e.g., "2025-04-11")
	gender: string;
	country: string | null;
	state: string | null;
	city: string | null;
	zodiac: string;
	faith: string | null;
	height: string | null;
	size: string | null;
	education: string | null;
	occupation: string | null;
	role: string;
	social_id: string | null;
	social_type: string | null;
	status: string;
	is_verified: number; // 0 or 1 (boolean-like)
	created_at: string; // ISO datetime string (e.g., "2025-04-06T13:42:14.000000Z")
	updated_at: string; // ISO datetime string (e.g., "2025-04-14T12:23:15.000000Z")
	roles: Role[];
}

interface Role {
	id: number;
	name: string;
	guard_name: string;
	created_at: string; // ISO datetime string
	updated_at: string; // ISO datetime string
	pivot: {
		model_type: string;
		model_id: string;
		role_id: number;
	};
}
