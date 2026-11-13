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
	dob: string | null;
	gender: string | null;
	country: string | null;
	state: string | null;
	zodiac: string | null;
	faith: string | null;
	occupation: string | null;
	role: string;
	status: string;
	is_verified: number;
	created_at: string;

	paid: boolean;
	phone: string | null;
	google_id: string | null;
	avatar: string | null;
	cover_pic: string | null;
	selfie: string | null;
	bio: string | null;
	city: string | null;
	height: string | null;
	size: string | null;
	education: string | null;
	social_id: string | null;
	social_type: string | null;
	updated_at: string;
	active_chats: number;
	user_preference: UserPreferenceType;

	// userId: string | null;
	// full_name: string | null;
	// is_email_verified: boolean;
	// in_chat?: boolean;
	// chat_id?: string | null;
	// chats?: UserChats[];
	// location?: string | null;
	// roles: Role[];
	// current_plan: any;

	// "fee_status": "WAIVED",
	// "registration_stage": "SET_PASSWORD",
	// "profile_photo": null,
	// "verification_selfie": null,
	// "pending_profile_photo": null,
	// "photo_reviewed_at": null,
	// "version": 1,
	// "access_level": null,
}

interface UserInfoParams {
	first_name: string;
	dob: string;
	gender: string;
}

interface ApiResponse<T = any> {
	message: string;
	status: number;
	data: T;
}

interface PaginationData<T = any> {
	current_page: number;
	data: T;
	first_page_url: string | null;
	from: number | null;
	last_page: number;
	last_page_url: string | null;
	links: Array<{
		url: string | null;
		label: string;
		active: boolean;
	}>;
	next_page_url: string | null;
	path: string;
	per_page: number;
	prev_page_url: string | null;
	to: number | null;
	total: number;
}

interface PaginatedResponse<T = any> extends ApiResponse<PaginationData<T>> {}
interface PagesType<T = any> {
	pages: PaginatedResponse<T>[];
	pageParams: number[];
}

// Define the full API response structure
// interface PaginatedResponse {
// 	message: string;
// 	status: number;
// 	data: PaginationData;
// }
