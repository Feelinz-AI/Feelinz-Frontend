type ArticleReactionType = "like" | "dislike" | "clear" | null;

interface ReactToArticleParams {
	article_id: string;
	user_id?: string;
	reaction_type: ArticleReactionType;
}

interface BookmarkArticleParams {
	type: "bookmark" | "unbookmark";
	article_id: string;
}

interface SubscribeToChannelParams {
	type: "subscribe" | "unsubscribe";
	channel_id: string;
}

interface Channel {
	id: number;
	name: string;
	image: string | null;
	is_favorited?: boolean;
	created_at: string;
	updated_at: string;
}

interface ArticleType {
	id: string;
	channel_id: number;
	title: string;
	caption: string;
	content: string;
	image?: string;
	published_at: string;
	created_at: string;
	updated_at: string;
	channel: Channel;
	reactions: any[];
	is_bookmarked?: boolean;
}

interface GetAllChannelsResponse extends ApiResponse<Channel[]> {}
interface GetAllArticlesResponse extends PaginatedResponse<ArticleType[]> {}
interface GetArticleByIdResponse extends ApiResponse<ArticleType> {}
