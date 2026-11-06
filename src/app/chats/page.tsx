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
import { getActiveChats, getStoredChatMessages } from "@/constants/data";

import ChatListing from "./chat-listing";
import ConversationView from "./conversation-view";
import FallbackLoader from "@/components/fallback/FallbackLoader";
import useEmptyState from "@/hooks/useEmptyState";
import withActiveStatusProtection from "@/hocs/withActiveStatusProtection";

function ChatPage() {
	const { chat_id } = useParams();
	const navigate = useNavigate();
	const dispatch = useAppDispatch();
	const retrievedActiveChatIndex = localStorage.getItem("activeChatIndex");
	const [activeChatIndex, setActiveChatIndex] = useState<number>(
		retrievedActiveChatIndex ? parseInt(retrievedActiveChatIndex) : 0,
	);

	const [isLoading, setIsLoading] = useState(true);
	const {
		data: apiChats = [],
		isLoading: isFetchingChats,
		isError,
		error,
	} = useGetAllUserChats();

	const [storedChats, setStoredChats] = useState<UserChats[]>(() =>
		getActiveChats(),
	);

	useEffect(() => {
		const handleUpdate = () => {
			setStoredChats(getActiveChats());
		};
		window.addEventListener("feelinz_chats_updated", handleUpdate);
		return () =>
			window.removeEventListener("feelinz_chats_updated", handleUpdate);
	}, []);

	const chats = useMemo(() => {
		if (apiChats && apiChats.length > 0) return apiChats;
		return storedChats;
	}, [apiChats, storedChats]);

	const activeChat = chats[activeChatIndex] || null;
	const { data: apiChatMessages = [], isLoading: isFetchingChatMsgs } =
		useGetUserChatMessages(activeChat?.chat_id || "");

	const [storedMessages, setStoredMessages] = useState<MessageResponseType[]>(
		[],
	);

	useEffect(() => {
		if (activeChat?.chat_id) {
			setStoredMessages(getStoredChatMessages(activeChat.chat_id));
		}
	}, [activeChat?.chat_id]);

	useEffect(() => {
		const handleMsgUpdate = () => {
			if (activeChat?.chat_id) {
				setStoredMessages(getStoredChatMessages(activeChat.chat_id));
			}
		};
		window.addEventListener("feelinz_msgs_updated", handleMsgUpdate);
		return () =>
			window.removeEventListener("feelinz_msgs_updated", handleMsgUpdate);
	}, [activeChat?.chat_id]);

	const chatMessages = useMemo(() => {
		if (apiChatMessages && apiChatMessages.length > 0) return apiChatMessages;
		return storedMessages;
	}, [apiChatMessages, storedMessages]);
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

	useEffect(() => {
		try {
			if (chat_id && chats?.length > 0) {
				const chatIndex = chats.findIndex((chat) => chat.chat_id === chat_id);

				if (chatIndex !== -1) {
					setActiveChatIndex(chatIndex);
					localStorage.setItem("activeChatIndex", chatIndex.toString());
				} else {
					setActiveChatIndex(0);
					localStorage.setItem("activeChatIndex", "0");
				}
			} else {
				localStorage.setItem("activeChatIndex", "0");
				setActiveChatIndex(0);
			}
		} catch (error) {
			console.log("ERROR", error);
		} finally {
			setIsLoading(false);
			hasUserChatMessagesFetched.current = false;
		}
	}, [chat_id, chats, setActiveChatIndex]);

	// Reset chat log when no chat is selected
	useEffect(() => {
		if (!chats[activeChatIndex]) {
			dispatch(setChatLog([]));
		}
	}, [activeChatIndex, chats, dispatch]);

	const { emptyState } = useEmptyState({
		data: chats,
		isError: isError && chats.length === 0,
		error,
		noResultTitle: "No Chats",
		noResultSubText:
			"You haven't started any chats yet. Start a chat to get started.",
	});

	if (isFetchingChats || isLoading) {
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
				onSelectChat={(index: number, selectedChatId: string) => {
					setActiveChatIndex(index);
					localStorage.setItem("activeChatIndex", index.toString());
					navigate(`/chat/${selectedChatId}`);
				}}
			/>
		);
	}

	return (
		<div className={cn("size-full bg-background overflow-hidden flex-column")}>
			{isFetchingChatMsgs && hasUserChatMessagesFetched.current ? (
				<ChatSkeletonLoader />
			) : (isError && chats.length === 0) ||
			  chats.length === 0 ||
			  !activeChat ? (
				emptyState
			) : (
				<ConversationView
					activeChat={activeChat}
					chats={chats}
					chatMessages={chatMessages}
					activeChatIndex={activeChatIndex}
					setActiveChatIndex={(index: number) => setActiveChatIndex(index)}
				/>
			)}
		</div>
	);
}

export default withActiveStatusProtection(ChatPage);
