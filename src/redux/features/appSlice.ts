import { PayloadAction, createSlice } from "@reduxjs/toolkit";
import {
	clearDiscoverySession,
	getDiscoverySessionRemainingSeconds,
	SESSION_CADENCE_MS,
	SESSION_CADENCE_SECONDS,
} from "@/lib/sessionTimer";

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
	if (typeof window === "undefined") return "ready";
	const savedBreak = localStorage.getItem("breakDuration");
	if (savedBreak) return "break";

	const remaining = getDiscoverySessionRemainingSeconds();
	if (remaining > 0) {
		return "expired";
	}
	if (
		localStorage.getItem("nextSessionTimer_targetTime") ||
		localStorage.getItem("discovery_session_ended_at")
	) {
		clearDiscoverySession();
		return "ready";
	}

	const savedScreen = localStorage.getItem("currentSessionState");
	if (savedScreen === "break") return "break";
	if (savedScreen === "active") {
		const activeTarget = localStorage.getItem("fabulousFiveTimer_targetTime");
		if (activeTarget) {
			const activeMs = parseInt(activeTarget, 10);
			if (!Number.isNaN(activeMs) && Date.now() >= activeMs) {
				const nextCadenceMs = Date.now() + SESSION_CADENCE_MS;
				localStorage.setItem(
					"nextSessionTimer_targetTime",
					String(nextCadenceMs),
				);
				localStorage.setItem("discovery_session_ended_at", String(Date.now()));
				localStorage.setItem(
					"nextSessionTimer",
					String(SESSION_CADENCE_SECONDS),
				);
				localStorage.removeItem("fabulousFiveTimer");
				localStorage.removeItem("fabulousFiveTimer_targetTime");
				localStorage.setItem("currentSessionState", "expired");
				return "expired";
			}
		}
		return "active";
	}
	if (savedScreen === "expired") return "expired";
	return "ready";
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
