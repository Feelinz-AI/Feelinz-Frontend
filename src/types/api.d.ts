// AUTH
interface RegisterUserParams {
	email: string;
	password: string;
	password_confirmation: string;
}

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
	location?: string | null;
	education: string | null;
	zodiac: string | null;
	location: string | null;
	faith: string | null;
	is_verified: number;
	created_at: string;
	updated_at: string;
}

interface PlanType {
	id: number;
	plan_id: number;
	name: string;
	slug: string;
	duration_days: number | null;
	price: string;
	features: string[] | null;
	is_active: boolean;
	updated_at: string;
	created_at: string;
}

interface UserType {
	id: string;
	first_name: string;
	last_name: string;
	email: string;
	paid: boolean;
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
	location?: string | null;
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
	active_chats: number;
	roles: Role[];
	current_plan: any;
	user_preference: UserPreferenceType;

	userId: string | null;
	full_name: string | null;
	is_email_verified: boolean;
	in_chat?: boolean;
	chat_id?: string | null;
	chats?: UserChats[];
}

interface UserInfoParams {
	first_name: string;
	dob: string;
	gender: string;
}
