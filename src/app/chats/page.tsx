import { useCallback, useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { ChatSkeletonLoader } from "@/components/fallback/SkeletonLoader";
import {
	useGetAllUserChats,
	useGetUserChatMessages,
} from "@/server/actions/chat/useChat";
import { setChatLog } from "@/redux/features/chatSlice";
import { useAppDispatch } from "@/types";
import { debounce } from "lodash";
import { useParams } from "react-router-dom";

import ChatBody from "./chat-body";
import ChatInput from "./chat-input";
import FallbackLoader from "@/components/fallback/FallbackLoader";
import useEmptyState from "@/hooks/useEmptyState";
import ChatHeader from "./chat-header";
import withActiveStatusProtection from "@/hocs/withActiveStatusProtection";

function ChatPage() {
	const { chat_id } = useParams();
	// const chat_id = "bb593f71-9c82-468c-87ac-bbacc50e2c4a";
	const dispatch = useAppDispatch();
	const [activeChatIndex, setActiveChatIndex] = useState<number | null>(0);

	const [isLoading, setIsLoading] = useState(true);
	const {
		data: chats = [],
		isLoading: isFetchingChats,
		isError,
		error,
	} = useGetAllUserChats();
	const { data: chatMessages = [], isLoading: isFetchingChatMsgs } =
		useGetUserChatMessages(chats[activeChatIndex as number]?.chat_id || "");

	const adjustBodyHeight = useCallback(
		debounce(() => {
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
		}, 100),
		[]
	);

	useEffect(() => {
		try {
			if (chat_id && chats) {
				chats.find((chat) => chat.chat_id === chat_id) &&
					setActiveChatIndex(
						chats.findIndex((chat) => chat.chat_id === chat_id)
					);
			} else {
				setActiveChatIndex(0);
			}
		} catch (error) {
			console.log("ERROR", error);
		} finally {
			setIsLoading(false);
		}
	}, [chat_id, chats, setActiveChatIndex]);

	useEffect(() => {
		// Adjust on page load and when resizing
		window.addEventListener("load", adjustBodyHeight);
		window.addEventListener("resize", adjustBodyHeight);
		adjustBodyHeight(); // Initial adjustment

		return () => {
			window.removeEventListener("load", adjustBodyHeight);
			window.removeEventListener("resize", adjustBodyHeight);
		};
	}, [adjustBodyHeight]);

	// Reset chat log when no chat is selected
	useEffect(() => {
		if (!chats[activeChatIndex as number]) {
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

	console.log("CHATS", chats, chatMessages);

	return (
		<div className={cn("size-full bg-background overflow-hidden flex-column")}>
			{isFetchingChatMsgs ? (
				<ChatSkeletonLoader />
			) : isError || chats.length === 0 ? (
				emptyState
			) : (
				<>
					<ChatHeader
						activeChatIndex={activeChatIndex as number}
						chats={chats}
						setActiveChatIndex={(index: number) => setActiveChatIndex(index)}
					/>
					<ChatBody
						chats={chats}
						chatMessages={chatMessages}
						activeChatIndex={activeChatIndex as number}
					/>
					<ChatInput activeChat={chats[activeChatIndex as number]} />
				</>
			)}
		</div>
	);
}

export default withActiveStatusProtection(ChatPage);
