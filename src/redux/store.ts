import { combineReducers, configureStore } from "@reduxjs/toolkit";
import AppStateReducer from "./features/appSlice";
import ChatStateReducer from "./features/chatSlice";
import ArticleReducer from "./features/postSlice";

import { persistStore, persistReducer } from "redux-persist";
import storageSession from "redux-persist/lib/storage/session";

// @ts-ignore
const persistConfig = {
	key: "feelingz-app-root", // Key for storage
	storage: storageSession, // Storage type (localStorage by default)
};

const persistChatConfig = {
	key: "feelingz-chat-root",
	storage: storageSession,
};

const rootReducer = combineReducers({
	// appState: persistReducer(persistConfig, AppStateReducer),
	appState: AppStateReducer,
	postSlice: ArticleReducer,
	chat: persistReducer(persistChatConfig, ChatStateReducer),
});

export const store = configureStore({
	reducer: rootReducer,
	middleware: (getDefaultMiddleware) =>
		getDefaultMiddleware({ serializableCheck: false }),
});

// Infer the `RootState` and `AppDispatch` types from the store itself
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

// Persistor
export const persistor = persistStore(store);
export default store;
