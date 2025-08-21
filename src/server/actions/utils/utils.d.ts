interface CreatePreferenceParams {
	min_age: number | null;
	max_age: number | null;
	height: string;
	size: string;
	education: string;
	state: string;
	city: string;
	country: string;
	faith: string;
}

interface ChangePasswordParams {
	current_password: string;
	password: string;
	password_confirmation: string;
}

interface NotificationData {
	article_id: string;
	chat_id: string;
	sender_id: string;
	sender_name: string;
	message: string;
	content: string;
	type: string;
}

interface NotificationType {
	id: string;
	type: string;
	notifiable_type: string;
	notifiable_id: string;
	data: NotificationData;
	read_at: string | null;
	created_at: string;
	updated_at: string;
}

interface UserSubscriptionPlanType {
	id: number;
	name: string;
	plan_id: number;
	slug: string;
	duration_days: number;
	price: string;
	features: "full_access" | "limited_access";
	is_active: boolean;
	created_at: string;
	updated_at: string;
}

type SubscriptionSlugType = "freemium" | "3-months" | "6-months" | "1-year";
type SubscriptionParams = {
	email: string;
	amount: number;
	slug: SubscriptionSlugType;
};
