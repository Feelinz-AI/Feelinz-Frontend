import { PayloadAction, createSlice } from "@reduxjs/toolkit";

type StateProp = {
	openMenu: boolean;
	screenSize: number;
	isNetwork: boolean;
	selectedTab: string;
};

const initialAppState: StateProp = {
	openMenu: false,
	screenSize: 0,
	isNetwork: true,
	selectedTab: "explore",
};

const appSlice = createSlice({
	name: "app",
	initialState: initialAppState,
	reducers: {
		setOpenMenu: (state, action: PayloadAction<boolean>) => {
			state.openMenu = action.payload;
		},
		setScreenSize: (state, action: PayloadAction<number>) => {
			state.screenSize = action.payload;
		},
		setNetwork: (state, { payload }) => {
			state.isNetwork = payload;
		},
		setSelectedTab: (state, { payload }) => {
			state.selectedTab = payload;
		},
	},
});

export default appSlice.reducer;
export const { setScreenSize, setOpenMenu, setNetwork, setSelectedTab } =
	appSlice.actions;
