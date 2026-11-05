import { PayloadAction, createSlice } from "@reduxjs/toolkit";

export type HomeScreenType = "ready" | "active" | "expired" | "break";

type StateProp = {
	openMenu: boolean;
	screenSize: number;
	isNetwork: boolean;
	isHeaderVariant: boolean;
	selectedTab: string;
	currentHomeScreen: HomeScreenType;
	breakDuration: string | null;
};

const getInitialHomeScreen = (): HomeScreenType => {
	if (typeof window === "undefined") return "expired";
	const savedBreak = localStorage.getItem("breakDuration");
	const savedScreen = localStorage.getItem("currentSessionState");
	if (savedScreen === "break" || savedBreak) return "break";
	if (
		savedScreen === "ready" ||
		savedScreen === "active" ||
		savedScreen === "expired"
	) {
		return savedScreen;
	}
	return "expired";
};

const getInitialBreakDuration = (): string | null => {
	if (typeof window === "undefined") return null;
	return localStorage.getItem("breakDuration");
};

const initialAppState: StateProp = {
	openMenu: false,
	screenSize: 0,
	isNetwork: true,
	isHeaderVariant: false,
	selectedTab: "explore",
	currentHomeScreen: getInitialHomeScreen(),
	breakDuration: getInitialBreakDuration(),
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
			localStorage.setItem("currentSessionState", payload);
		},
		setBreakDuration: (state, { payload }: PayloadAction<string | null>) => {
			state.breakDuration = payload;
			if (payload) {
				localStorage.setItem("breakDuration", payload);
			} else {
				localStorage.removeItem("breakDuration");
			}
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
	setBreakDuration,
} = appSlice.actions;
