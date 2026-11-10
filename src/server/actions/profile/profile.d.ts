interface CreateMediaParams {
	file: File;
	type: "Media" | "Profile" | "Selfie" | "Cover";
}

type UpdateMediaParams = CreateMediaParams & { media_id: string };

interface PostSelfieParams {
	file: File;
	type: "selfie" | "profile";
}

interface MakeProfileOrCoverParams {
	media_id: string;
	type: "avatar" | "cover_pic";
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
	location?: string;
	zodiac: string;
	faith: string;
	height: string;
	size: string;
	education: string;
	occupation: string;
}

interface MediaType {
	id: string;
	user_id?: string;
	type?: string;
	path: string;
	mime_type: string;
	size?: number | null;
	created_at: string;
	user?: UserType;
	tag?: string;
	updated_at: string;
}

interface ReactionType {
	id: string;
	channel_image: string;
	user_id: string;
	article_id: string;
	type: string;
	created_at: string;
	updated_at: string;
	user: UserType;
	article: ArticleType;

	is_hidden?: boolean;
}

interface PublicViewItem {
	id: string;
	type: "liked" | "disliked" | string;
	channelName: string;
	title: string;
	caption?: string;
}
