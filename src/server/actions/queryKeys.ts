/**
 * Unified Query Key Factories
 * Following the nextjs-agent-kit query key factory pattern
 */

export const exploreQueryKeys = {
	all: ["articles"] as const,
	lists: () => [...exploreQueryKeys.all, "list"] as const,
	list: (params?: { page?: number; query?: string }) =>
		[...exploreQueryKeys.lists(), params] as const,
	infinite: (searchValue: string = "") =>
		[...exploreQueryKeys.all, "infinite", searchValue] as const,
	infiniteAll: () => [...exploreQueryKeys.all, "infinite"] as const,
	details: () => [...exploreQueryKeys.all, "detail"] as const,
	detail: (article_id: string) =>
		[...exploreQueryKeys.all, article_id] as const,
	channels: () => ["channels"] as const,
	channel: (id: string | number) => ["channels", id] as const,
};

export const profileQueryKeys = {
	all: ["profile"] as const,
	userProfile: () => [...profileQueryKeys.all, "userProfile"] as const,
	thirdUserProfile: (userId: string) => ["thirdUserProfile", userId] as const,
	media: {
		all: () => ["userMedia"] as const,
		user: (targetUserId?: string) =>
			targetUserId
				? (["userMedia", targetUserId] as const)
				: (["userMedia"] as const),
		detail: (media_id: string) => ["userMedia", media_id] as const,
	},
	reactions: {
		all: () => ["userReactions"] as const,
		user: (targetUserId?: string) =>
			targetUserId
				? (["userReactions", targetUserId] as const)
				: (["userReactions"] as const),
	},
};

export const chatQueryKeys = {
	all: ["user_chats"] as const,
	lists: () => [...chatQueryKeys.all] as const,
	messages: (chat_id: string) => [...chatQueryKeys.all, chat_id] as const,
	detail: (chat_id: string) => [...chatQueryKeys.all, chat_id] as const,
};

export const homeQueryKeys = {
	all: ["home"] as const,
	matchingFive: () => ["getMatchingFive"] as const,
	sessionStatus: () => [...homeQueryKeys.all, "sessionStatus"] as const,
};

export const utilsQueryKeys = {
	all: ["utils"] as const,
	bookmarks: {
		all: () => ["userBookmarks"] as const,
		infinite: () => ["userBookmarks", "infinite"] as const,
	},
	preference: () => [...profileQueryKeys.all, "userPreference"] as const,
	subscription: () => [...profileQueryKeys.all, "userSubscription"] as const,
	plans: () => [...profileQueryKeys.all, "allPlans"] as const,
};

export const notificationsQueryKeys = {
	all: () => ["userNotifications"] as const,
	infinite: () => ["userNotifications", "infinite"] as const,
};
