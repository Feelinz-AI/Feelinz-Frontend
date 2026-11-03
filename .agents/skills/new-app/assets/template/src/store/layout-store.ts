import { create } from "zustand";
import { persist, PersistStorage } from "zustand/middleware";

interface LayoutState {
	constantWidth: number;
	sidebarWidth: number;
	setSidebarWidth: (value: number) => void;
}

const sessionStorageImpl: PersistStorage<{ sidebarWidth: number }> = {
	getItem: (name) => {
		if (typeof window === "undefined") return null;
		const item = sessionStorage.getItem(name);
		return item ? JSON.parse(item) : null;
	},
	setItem: (name, value) => {
		if (typeof window === "undefined") return;
		sessionStorage.setItem(name, JSON.stringify(value));
	},
	removeItem: (name) => {
		if (typeof window === "undefined") return;
		sessionStorage.removeItem(name);
	},
};

export const useLayoutStore = create<LayoutState>()(
	persist(
		(set) => ({
			constantWidth: 80,
			sidebarWidth: 260,
			setSidebarWidth: (value) => set({ sidebarWidth: value }),
		}),
		{
			name: "app-layout-settings",
			storage: sessionStorageImpl,
			partialize: (state) => ({ sidebarWidth: state.sidebarWidth }),
		},
	),
);
