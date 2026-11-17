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
	chat_id: string;
	sender_id: string;
	sender_name: string;
	message: string;
	type: string;

	// TODO: These are the new fields
	article_id: string;
	content: string;
	sender_avatar?: string;
	sender_occupation?: string;
	status?: "pending" | "accepted" | "rejected" | string;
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

type SubscriptionSlugType = "freemium" | "3-months" | "6-months" | "1-year";
type SubscriptionParams = {
	email: string;
	amount: number;
	slug: SubscriptionSlugType;
};

interface BookmarkItemType {
	id: string;
	article_id: string;
	user_id: string;
	created_at: string;
	article: ArticleType;
}

interface GetAllNotificationsResponse
	extends PaginatedResponse<NotificationType[]> {
	notifications?: NotificationType[];
}
