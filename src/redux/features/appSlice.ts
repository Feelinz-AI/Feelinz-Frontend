import { PayloadAction, createSlice } from "@reduxjs/toolkit";

type StateProp = {
	openMenu: boolean;
	screenSize: number;
	isNetwork: boolean;
	isHeaderVariant: boolean;
	selectedTab: string;
	currentHomeScreen: "ready" | "active" | "expired";
};

const initialAppState: StateProp = {
	openMenu: false,
	screenSize: 0,
	isNetwork: true,
	isHeaderVariant: false,
	selectedTab: "explore",
	currentHomeScreen: "expired",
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
		setIsHeaderVariant: (state, { payload }) => {
			state.isHeaderVariant = payload;
		},
		setCurrentHomeScreen: (state, { payload }) => {
			state.currentHomeScreen = payload;
		},
	},
});

export default appSlice.reducer;
export const {
	setScreenSize,
	setOpenMenu,
	setNetwork,
	setSelectedTab,
	setIsHeaderVariant,
	setCurrentHomeScreen,
} = appSlice.actions;
