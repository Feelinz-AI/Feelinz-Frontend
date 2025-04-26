// AUTH
interface RegisterUserParams {
	email: string;
	password: string;
	password_confirmation: string;
}

// MESSAGING
export type ChatProps = {
	chat_id?: string;
	type: "msg" | "error" | "intro-msg";
	message?: string;
	images?: string[];
	incoming?: boolean | string;
	outgoing?: boolean | string;
	timestamp?: number;
	error?: boolean;
	loading?: boolean;
};

interface Role {
	id: number;
	name: string;
	guard_name: string;
	created_at: string;
	updated_at: string;
	pivot: { model_type: string; model_id: string; role_id: number };
}

interface UserPreferenceType {
	id: number;
	user_id: string;
	min_age: number | null;
	max_age: number | null;
	height: string | null;
	size: string | null;
	country: string | null;
	state: string | null;
	city: string | null;
	education: string | null;
	location: string | null;
	faith: string | null;
	is_verified: number;
	created_at: string;
	updated_at: string;
}

interface UserType {
	id: string;
	first_name: string;
	last_name: string;
	email: string;
	phone: string | null;
	avatar: string | null;
	cover_pic: string | null;
	selfie: string | null;
	bio: string | null;
	dob: string | null;
	gender: string | null;
	country: string | null;
	state: string | null;
	city: string | null;
	zodiac: string | null;
	faith: string | null;
	height: string | null;
	size: string | null;
	education: string | null;
	occupation: string | null;
	role: string;
	social_id: string | null;
	social_type: string | null;
	status: string;
	is_verified: number;
	created_at: string;
	updated_at: string;
	roles: Role[];
	user_preference: UserPreferenceType;

	userId: string | null;
	full_name: string | null;
	is_selfie_verified: string | null;
}

interface UserInfoParams {
	first_name: string;
	last_name: string;
	dob: string;
	gender: string;
}
