import { PayloadAction, createSlice } from "@reduxjs/toolkit";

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

			if (state.posts.includes(post_id)) {
				state.posts = state.posts.filter((id) => id !== post_id);
			} else {
				state.posts.push(post_id);
			}
		},
	},
});

export const { setPosts, toggleBookmarkPost } = postSlice.actions;

export default postSlice.reducer;
