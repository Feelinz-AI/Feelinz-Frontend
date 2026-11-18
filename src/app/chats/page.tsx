import { useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { ChatSkeletonLoader } from "@/components/fallback/SkeletonLoader";
import {
	useGetAllUserChats,
	useGetUserChatMessages,
} from "@/server/actions/chat/useChat";
import { setChatLog } from "@/redux/features/chatSlice";
import { useAppDispatch } from "@/types";
import { useNavigate, useParams } from "react-router-dom";
// import { getActiveChats, getStoredChatMessages } from "@/constants/data";

import ChatListing from "./chat-listing";
import ConversationView from "./conversation-view";
import FallbackLoader from "@/components/fallback/FallbackLoader";
import useEmptyState from "@/hooks/useEmptyState";
import withActiveStatusProtection from "@/hocs/withActiveStatusProtection";
import BackArrow from "@/components/reuseables/BackArrow";

function ChatPage() {
	const { chat_id } = useParams();
	const navigate = useNavigate();
	const dispatch = useAppDispatch();

	const {
		data: apiChats = [],
		isLoading: isFetchingChats,
		isFetching: isRefetchingChats,
		isError,
		error,
	} = useGetAllUserChats();

	// const [storedChats, setStoredChats] = useState<UserChats[]>(() =>
	// 	getActiveChats(),
	// );

	// useEffect(() => {
	// 	const handleUpdate = () => {
	// 		setStoredChats(getActiveChats());
	// 	};
	// 	window.addEventListener("feelinz_chats_updated", handleUpdate);
	// 	return () =>
	// 		window.removeEventListener("feelinz_chats_updated", handleUpdate);
	// }, []);

	// const chats = useMemo(() => {
	// 	if (apiChats && apiChats.length > 0) return apiChats;
	// 	return storedChats;
	// }, [apiChats, storedChats]);
	const chats = useMemo(
		() =>
			(apiChats || []).sort(
				(a, b) =>
					new Date(b.created_at || 0).getTime() -
					new Date(a.created_at || 0).getTime(),
			),
		[apiChats],
	);

	const computedChatIndex = useMemo(() => {
		if (chat_id && chats.length > 0) {
			const idx = chats.findIndex((c) => c.chat_id === chat_id);
			return idx !== -1 ? idx : 0;
		}
		const retrieved = localStorage.getItem("activeChatIndex");
		return retrieved ? parseInt(retrieved, 10) : 0;
		// return -1;
	}, [chat_id, chats]);

	const [activeChatIndex, setActiveChatIndex] =
		useState<number>(computedChatIndex);

	// useEffect(() => {
	// 	setActiveChatIndex(computedChatIndex);
	// 	localStorage.setItem("activeChatIndex", computedChatIndex.toString());
	// }, [computedChatIndex]);

	const activeChat = useMemo(() => {
		if (chat_id) {
			return chats.find((c) => c.chat_id === chat_id) || null;
		}
		return chats[activeChatIndex] || null;
	}, [chat_id, chats, activeChatIndex]);

	const { data: apiChatMessages = [], isLoading: isFetchingChatMsgs } =
		useGetUserChatMessages(activeChat?.chat_id);
	const chatMessages = useMemo(() => apiChatMessages || [], [apiChatMessages]);

	// const [storedMessages, setStoredMessages] = useState<MessageResponseType[]>(
	// 	() => (activeChat?.chat_id ? getStoredChatMessages(activeChat.chat_id) : []),
	// );

	// useEffect(() => {
	// 	if (activeChat?.chat_id) {
	// 		setStoredMessages(getStoredChatMessages(activeChat.chat_id));
	// 	}
	// }, [activeChat?.chat_id]);

	// useEffect(() => {
	// 	const handleMsgUpdate = () => {
	// 		if (activeChat?.chat_id) {
	// 			setStoredMessages(getStoredChatMessages(activeChat.chat_id));
	// 		}
	// 	};
	// 	window.addEventListener("feelinz_msgs_updated", handleMsgUpdate);
	// 	return () =>
	// 		window.removeEventListener("feelinz_msgs_updated", handleMsgUpdate);
	// }, [activeChat?.chat_id]);

	// const chatMessages = useMemo(() => {
	// 	if (apiChatMessages && apiChatMessages.length > 0) return apiChatMessages;
	// 	if (activeChat?.chat_id) {
	// 		const fallback = getStoredChatMessages(activeChat.chat_id);
	// 		if (fallback.length > 0) return fallback;
	// 	}
	// 	return storedMessages;
	// }, [apiChatMessages, storedMessages, activeChat?.chat_id]);

	const hasUserChatMessagesFetched = useRef(false);

	useEffect(() => {
		const adjustBodyHeight = () => {
			const header = document.querySelector(".chat-header") as HTMLElement;
			const footer = document.querySelector(".chat-footer") as HTMLElement;
			const body = document.querySelector(".chat-body") as HTMLElement;

			if (header && footer && body) {
				const headerHeight = header.offsetHeight;
				const footerHeight = footer.offsetHeight;
				const availableHeight =
					window.innerHeight - (headerHeight + footerHeight);
				body.style.height = `${availableHeight}px`;
			}
		};

		window.addEventListener("load", adjustBodyHeight);
		window.addEventListener("resize", adjustBodyHeight);
		adjustBodyHeight(); // Initial adjustment

		return () => {
			window.removeEventListener("load", adjustBodyHeight);
			window.removeEventListener("resize", adjustBodyHeight);
		};
	}, []);

	// Reset chat log when no chat is selected
	useEffect(() => {
		if (!chats[activeChatIndex]) {
			dispatch(setChatLog([]));
		}
	}, [activeChatIndex, chats, dispatch]);

	const isChatUnavailable = Boolean(chat_id && !activeChat);

	const { emptyState } = useEmptyState({
		data: isChatUnavailable ? [] : chats,
		isError: isError && chats.length === 0,
		error,
		noResultTitle: isChatUnavailable ? "Chat Not Found" : "No Chats",
		noResultSubText: isChatUnavailable
			? "This conversation is no longer available or has expired."
			: "You haven't started any chats yet. Start a chat to get started.",
	});

	if (isFetchingChats && chats.length === 0) {
		return (
			<div className="loader-full">
				<FallbackLoader />
			</div>
		);
	}

	if (!chat_id) {
		return (
			<ChatListing
				chats={chats}
				onSelectChat={(index: number) => {
					setActiveChatIndex(index);
					localStorage.setItem("activeChatIndex", index.toString());
					// navigate(`/chat/${selectedChatId}`);
				}}
			/>
		);
	}

	console.log("test", isError, chats, activeChat, activeChatIndex);

	return (
		<div className={cn("size-full bg-background overflow-hidden flex-column")}>
			{(isFetchingChatMsgs && hasUserChatMessagesFetched.current) ||
			(isRefetchingChats && !activeChat) ? (
				<ChatSkeletonLoader />
			) : (isError && chats.length === 0) ||
			  chats.length === 0 ||
			  !activeChat ? (
				// <div className="h-[calc(100svh-(--header-height))]">
				<div className="flex-column gap-6 md:gap-8 page-container max-w-2xl lg:max-w-3xl mx-auto w-full">
					<BackArrow onHandleGoBack={() => navigate("/chat")} />

					{emptyState}
				</div>
			) : (
				<ConversationView
					activeChat={activeChat}
					chats={chats}
					chatMessages={chatMessages}
					isMessagesLoading={isFetchingChatMsgs}
					activeChatIndex={activeChatIndex}
					setActiveChatIndex={(index: number) => setActiveChatIndex(index)}
				/>
			)}
		</div>
	);
}

export default withActiveStatusProtection(ChatPage);
