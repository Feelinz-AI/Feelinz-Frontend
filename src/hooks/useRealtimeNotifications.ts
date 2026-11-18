import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import echo from "@/lib/pusher";
import useUser from "@/hooks/useUser";
import { useGetAllUserChats } from "@/server/actions/chat/useChat";
import { useGetAllNotifications } from "@/server/actions/notifications/useNotification";
import {
	chatQueryKeys,
	notificationsQueryKeys,
} from "@/server/actions/queryKeys";

interface RealtimeChatEvent {
	chat_id?: string;
	sender_id?: string;
	type?: string;
	data?: {
		type?: string;
		chat_id?: string;
	};
}

const CHAT_NOTIFICATION_TYPES = new Set([
	"new_message",
	"new_chat_request",
	"new_chat_request_accept",
]);

const EMPTY_CHATS: UserChats[] = [];
const channelRefCounts = new Map<string, number>();

export function useRealtimeNotifications() {
	const { userInfo } = useUser();
	const { pathname } = useLocation();
	const pathnameRef = useRef(pathname);
	pathnameRef.current = pathname;
	const queryClient = useQueryClient();
	const [hasRealtimeChatEvent, setHasRealtimeChatEvent] = useState(false);

	const canAccessChats = Boolean(
		userInfo?.id && userInfo?.status === "active",
	);
	const { data: chats = EMPTY_CHATS } = useGetAllUserChats(canAccessChats);
	const { data: notificationsData } = useGetAllNotifications();

	const notifications = useMemo(
		() =>
			notificationsData?.pages?.flatMap(
				(page: { notifications?: NotificationType[] }) =>
					page?.notifications || [],
			) || [],
		[notificationsData],
	);

	const unreadNotificationsCount = useMemo(
		() => notifications.filter((n: NotificationType) => !n?.read_at).length,
		[notifications],
	);

	const hasUnreadChatFromServer = useMemo(() => {
		const hasUnreadCount = chats.some(
			(chat) =>
				Number((chat as { unread_count?: number })?.unread_count || 0) > 0,
		);
		if (hasUnreadCount) return true;

		return notifications.some((n: NotificationType) => {
			if (n?.read_at) return false;
			const type = n?.data?.type || n?.type || "";
			return CHAT_NOTIFICATION_TYPES.has(type);
		});
	}, [chats, notifications]);

	useEffect(() => {
		if (pathname.startsWith("/chat")) {
			setHasRealtimeChatEvent(false);
		}
	}, [pathname]);

	const chatIdsKey = useMemo(
		() =>
			chats
				.map((c) => c.chat_id)
				.filter(Boolean)
				.join(","),
		[chats],
	);

	useEffect(() => {
		const userId = userInfo?.id;
		if (!userId) return;

		const joinedChannels: string[] = [];

		const handleIncomingEvent = (event: RealtimeChatEvent) => {
			const incomingChatId = event?.chat_id || event?.data?.chat_id;
			const eventType = event?.type || event?.data?.type;
			const isFromSelf = Boolean(
				event?.sender_id && event.sender_id === userId,
			);
			const isViewingSameChat =
				Boolean(incomingChatId) &&
				pathnameRef.current === `/chat/${incomingChatId}`;

			if (
				!isFromSelf &&
				!isViewingSameChat &&
				(!eventType || CHAT_NOTIFICATION_TYPES.has(eventType))
			) {
				setHasRealtimeChatEvent(true);
			}

			queryClient.invalidateQueries({ queryKey: chatQueryKeys.all });
			if (incomingChatId) {
				queryClient.invalidateQueries({
					queryKey: chatQueryKeys.messages(incomingChatId),
				});
			}
			queryClient.invalidateQueries({
				queryKey: notificationsQueryKeys.all(),
			});
			queryClient.invalidateQueries({
				queryKey: notificationsQueryKeys.infinite(),
			});
		};

		const joinChannel = (channelName: string) => {
			const currentCount = channelRefCounts.get(channelName) ?? 0;
			channelRefCounts.set(channelName, currentCount + 1);
			joinedChannels.push(channelName);
			return echo.private(channelName);
		};

		try {
			const userChannelName = `App.Models.User.${userId}`;
			const userChannel = joinChannel(userChannelName);

			userChannel.notification((notification: RealtimeChatEvent) => {
				handleIncomingEvent(notification);
			});
			userChannel.listen("ChatMessageSent", handleIncomingEvent);

			const chatIds = chatIdsKey ? chatIdsKey.split(",") : [];
			for (const chatId of chatIds) {
				const chatChannelName = `chat.${chatId}`;
				const chatChannel = joinChannel(chatChannelName);
				chatChannel.listen("ChatMessageSent", handleIncomingEvent);
			}
		} catch (error) {
			void error;
		}

		return () => {
			for (const channelName of joinedChannels) {
				const nextCount = (channelRefCounts.get(channelName) ?? 1) - 1;
				if (nextCount <= 0) {
					channelRefCounts.delete(channelName);
					try {
						echo.leave(channelName);
					} catch (error) {
						void error;
					}
				} else {
					channelRefCounts.set(channelName, nextCount);
				}
			}
		};
	}, [userInfo?.id, chatIdsKey, queryClient]);

	return {
		hasNewChat: hasUnreadChatFromServer || hasRealtimeChatEvent,
		unreadNotificationsCount,
	};
}

export default useRealtimeNotifications;
