type ArticleReactionType = "like" | "dislike" | null;

interface ReactToArticleParams {
	article_id: string;
	user_id?: string;
	reaction_type: ArticleReactionType;
}

interface BookmarkArticleParams {
	type: "bookmark" | "unbookmark";
	article_id: string;
}

interface Article {
	id: string;
	title: string;
	content?: string;
}

// Define the pagination data structure
interface PaginationData {
	current_page: number;
	data: Article[];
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

// Define the full API response structure
interface PaginatedResponse {
	message: string;
	status: number;
	data: PaginationData;
}

interface PagesType {
	pages: PaginatedResponse[];
	pageParams: number[];
}
