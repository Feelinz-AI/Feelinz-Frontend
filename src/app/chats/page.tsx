import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { ChatSkeletonLoader } from "@/components/fallback/SkeletonLoader";
import {
	useGetAllUserChats,
	useGetUserChatMessages,
} from "@/server/actions/chat/useChat";
import { setChatLog } from "@/redux/features/chatSlice";
import { useAppDispatch } from "@/types";
import { useParams } from "react-router-dom";

import ChatBody from "./chat-body";
import ChatInput from "./chat-input";
import FallbackLoader from "@/components/fallback/FallbackLoader";
import useEmptyState from "@/hooks/useEmptyState";
import ChatHeader from "./chat-header";
import withActiveStatusProtection from "@/hocs/withActiveStatusProtection";

function ChatPage() {
	const { chat_id } = useParams();
	const dispatch = useAppDispatch();
	const retrievedActiveChatIndex = localStorage.getItem("activeChatIndex");
	const [activeChatIndex, setActiveChatIndex] = useState<number>(
		retrievedActiveChatIndex ? parseInt(retrievedActiveChatIndex) : 0
	);

	const [isLoading, setIsLoading] = useState(true);
	const {
		data: chats = [],
		isLoading: isFetchingChats,
		isError,
		error,
	} = useGetAllUserChats();

	const activeChat = chats[activeChatIndex] || null;
	const { data: chatMessages = [], isLoading: isFetchingChatMsgs } =
		useGetUserChatMessages(activeChat?.chat_id || "");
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
		isError,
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

	return (
		<div className={cn("size-full bg-background overflow-hidden flex-column")}>
			{isFetchingChatMsgs && hasUserChatMessagesFetched.current ? (
				<ChatSkeletonLoader />
			) : isError || chats.length === 0 ? (
				emptyState
			) : (
				<>
					<ChatHeader
						activeChatIndex={activeChatIndex}
						chats={chats}
						setActiveChatIndex={(index: number) => setActiveChatIndex(index)}
					/>
					<ChatBody
						chats={chats}
						chatMessages={chatMessages}
						activeChatIndex={activeChatIndex}
					/>
					<ChatInput activeChat={chats[activeChatIndex]} />
				</>
			)}
		</div>
	);
}

export default withActiveStatusProtection(ChatPage);
