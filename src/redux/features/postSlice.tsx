import { PayloadAction, createSlice } from "@reduxjs/toolkit";

type ArticleListProps = {
	posts: ArticleType[];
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
				// @ts-ignore
				post.channel.is_subscribed = !post.channel?.is_subscribed;
			}
		},

		toggleReactToPost: (
			state,
			action: PayloadAction<{
				post_id: string;
				user_id: string;
				reaction: ArticleReactionType;
			}>
		) => {
			const { post_id, reaction, user_id } = action.payload;
			const post = state.posts.find((p) => p.id === post_id);

			if (post && post.reactions.length > 0) {
				const userReactionObject = post.reactions?.find(
					(reaction) => reaction.user_id === user_id
				);
				if (!userReactionObject) {
					return;
				}
				userReactionObject.type = reaction;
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
