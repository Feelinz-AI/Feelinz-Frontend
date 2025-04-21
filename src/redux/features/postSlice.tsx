import { PayloadAction, createSlice } from "@reduxjs/toolkit";

export interface ArticleType {
	id: string;
	is_bookmarked: boolean;
	is_reacted: boolean;
	reaction: ArticleReactionType;
	[key: string]: any;
}

type ArticleListProps = {
	posts: any[];
};

const initialState: ArticleListProps = {
	posts: [],
};

const postSlice = createSlice({
	name: "posts",
	initialState,
	reducers: {
		setPosts: (state, action) => {
			state.posts = action.payload;
		},

		toggleBookmarkPost: (state, action: PayloadAction<string>) => {
			const post_id = action.payload;
			const post = state.posts.find((p) => p.id === post_id);

			if (post) {
				post.is_bookmarked = !post.is_bookmarked;
			}
		},

		toggleSubscribeToChannel: (state, action: PayloadAction<string>) => {
			const post_id = action.payload;
			const post = state.posts.find((p) => p.id === post_id);

			if (post) {
				post.channel.is_subscribed = !post.channel.is_subscribed;
			}
		},

		toggleReactToPost: (
			state,
			action: PayloadAction<{
				post_id: string;
				reaction: ArticleReactionType;
			}>
		) => {
			const { post_id, reaction } = action.payload;
			const post = state.posts.find((p) => p.id === post_id);

			if (post) {
				if (post.reaction === reaction && post.is_reacted) {
					// Undo reaction
					post.is_reacted = false;
					post.reaction = null;
				} else {
					// Set new reaction
					post.is_reacted = true;
					post.reaction = reaction;
				}
			}
		},
	},
});

export const {
	setPosts,
	toggleBookmarkPost,
	toggleSubscribeToChannel,
	toggleReactToPost,
} = postSlice.actions;

export default postSlice.reducer;
