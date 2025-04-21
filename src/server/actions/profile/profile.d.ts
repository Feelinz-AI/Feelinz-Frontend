interface CreateMediaParams {
	file: File;
	type: "Media" | "Profile" | "Selfie" | "Cover";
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

interface MediaType {
	id: number;
	user_id: string;
	type: string;
	path: string;
	mime_type: string;
	size: number;
	created_at: string;
	updated_at: string;
}

interface ReactionType {
	id: number;
	channel_image: string;
	user_id: string;
	article_id: number;
	type: string;
	created_at: string;
	updated_at: string;
	user: UserType;
	article: ArticleType;

	// article: {
	// 	id: 1;
	// 	channel_id: 5;
	// 	title: "Consectetur atque vitae aut dicta.";
	// 	content: "Voluptatem ipsa sed itaque tempore vel. Unde nam sed qui sequi ipsam maiores. Asperiores quia sit facilis dicta quam sit ratione. Sed quia ratione tenetur est atque praesentium. Ducimus labore blanditiis quia. Et accusamus voluptatem est quia quibusdam harum neque ipsam.";
	// 	image: "https://via.placeholder.com/640x480.png/0099ee?text=repellendus";
	// 	published_at: "2025-02-06 13:38:15";
	// 	created_at: "2025-04-18T13:38:15.000000Z";
	// 	updated_at: "2025-04-18T13:38:15.000000Z";
	// };
}
