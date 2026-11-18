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

interface GetAllNotificationsResponse extends PaginatedResponse<
	NotificationType[]
> {
	notifications?: NotificationType[];
}
