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
			const post = state.posts.find((p) => String(p.id) === String(post_id));

			if (post) {
				post.is_bookmarked = !post.is_bookmarked;
			}
		},

		toggleSubscribeToChannel: (
			state,
			action: PayloadAction<
				{ channel_id?: string | number; post_id?: string } | string
			>,
		) => {
			const payload = action.payload;
			const channelIdStr =
				typeof payload === "string"
					? payload
					: payload.channel_id
						? String(payload.channel_id)
						: undefined;
			const postId = typeof payload === "object" ? payload.post_id : undefined;

			state.posts.forEach((post) => {
				if (
					(channelIdStr && String(post.channel?.id) === channelIdStr) ||
					(postId && String(post.id) === String(postId))
				) {
					if (post.channel) {
						post.channel.is_favorited = !post.channel.is_favorited;
					}
				}
			});
		},

		toggleReactToPost: (
			state,
			action: PayloadAction<{
				post_id: string;
				user_id: string;
				reaction: ArticleReactionType;
			}>,
		) => {
			const { post_id, reaction, user_id } = action.payload;
			const post = state.posts.find((p) => String(p.id) === String(post_id));

			if (post) {
				if (!post.reactions) post.reactions = [];
				const userReactionIndex = post.reactions.findIndex(
					(r: any) => r.user_id === user_id,
				);
				if (userReactionIndex >= 0) {
					if (reaction === null) {
						post.reactions.splice(userReactionIndex, 1);
					} else {
						post.reactions[userReactionIndex].type = reaction;
					}
				} else if (reaction !== null) {
					post.reactions.push({
						id: `reaction-${Date.now()}`,
						user_id,
						type: reaction,
						article_id: post_id,
					});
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
