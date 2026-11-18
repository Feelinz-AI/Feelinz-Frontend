import { useEffect, useMemo, useRef } from "react";
import { useAppSelector, useAppDispatch } from "@/types";
import { setChatLog } from "@/redux/features/chatSlice";

import { showToast } from "@/lib/utils";
import Chat from "./chat";
import echo from "@/lib/pusher";
import useUser from "@/hooks/useUser";
import { getFullName } from "@/lib";

// Message templates
const getOutgoingMessage = (name: string) =>
	`${name} is now aware you would like to chat with them. Now we wait... for them to respond to your chat request. We hope this is the start of something special... good luck! 😊`;

const getIncomingMessage = (name: string) =>
	`${name} would like to have a chat with you. Rest assured any messages they send would not be delivered to you except you accept the chat request. To accept a chat request, simply type and send a message and ${name} will get your message and would then be able to chat. If you are not interested in chatting with ${name}, you can simply ignore this message and wait for it to auto-delete in a few hours, or you can delete it yourself right away. Consider checking out ${name}'s profile before making a decision. Good luck!`;

function ChatBody({
	chats,
	chatMessages,
	activeChatIndex,
}: {
	chats: UserChats[];
	chatMessages: MessageResponseType[];
	activeChatIndex: number;
}) {
	const { chatLog } = useAppSelector((state) => state.chat);
	const { userInfo, userToken } = useUser();
	const activeChat = useMemo(
		() => chats[activeChatIndex],
		[activeChatIndex, chats],
	);

	const dispatch = useAppDispatch();
	const elemRef = useRef<HTMLDivElement>(null);
	const channelRef = useRef<any>(null);

	const systemMessage = useMemo(() => {
		if (!activeChat || !userInfo) {
			return null;
		}

		const otherUserName = getFullName(activeChat.other_user, "Someone");
		const isChatInitiator = activeChat.other_user.id !== userInfo.id;

		return isChatInitiator
			? getOutgoingMessage(otherUserName)
			: getIncomingMessage(otherUserName);
	}, [activeChat, userInfo]);

	// Real-time messaging with Reverb
	useEffect(() => {
		if (!activeChat || !userInfo || !userToken) {
			if (!userToken) {
				showToast(
					"error",
					"Authentication userToken missing. Please log in again.",
				);
			}
			return;
		}

		const channelName = `chat.${activeChat.chat_id}`;
		try {
			channelRef.current = echo.private(channelName);
			const channel = channelRef.current;
			console.log("CHANNEL", channel);

			channel.error((error: any) => {
				const message = error?.message || "Failed to connect to chat channel";
				if (error.status === 401 || error.status === 403) {
					console.error("Authentication failed. Please log in again.");
				} else {
					console.error("Failed to connect to chat channel. Please try again.");
				}
				console.error("Reverb subscription error:", error, message);
			});

			channel.subscribed(() => {
				console.log(`Successfully subscribed to ${channelName}`);
			});

			channel.listen("ChatMessageSent", (event: any) => {
				console.log("Received MessageSent event:", event);
				const newMessage: MessageType = {
					type: "text",
					id: event.id,
					chat_id: event.chat_id,
					message: event.content,
					incoming: event.sender_id !== userInfo.id,
					outgoing: event.sender_id === userInfo.id,
					timestamp: event.created_at,
					// attachments: event?.attachments || [],
				};

				// Only add message if consented or outgoing - if (activeChat?.is_consented)
				event.sender_id !== userInfo.id &&
					dispatch(setChatLog([...chatLog, newMessage]));
			});

			channel.listenToAll((event: string, data: any) => {
				console.log("All events:", event, data);
			});
		} catch (error: any) {
			const message = error?.message || "Failed to connect to chat channel";
			console.error("Reverb subscription error:", error, message);
		}

		return () => {
			if (channelRef.current) {
				console.log(`Unsubscribing from ${channelName}`);
				channelRef.current.stopListening("ChatMessageSent");
				echo.leave(channelName);
			}
		};
	}, [activeChat, userInfo]);

	// Initialize chat log and intro message
	useEffect(() => {
		const introMessage = systemMessage
			? {
					id: `intro-${activeChat.chat_id}`, // Unique ID per chat
					chat_id: activeChat.chat_id,
					message: systemMessage,
					incoming: true,
					outgoing: false,
					timestamp: activeChat.created_at,
					status: "pending",
				}
			: null;

		const formattedMessages =
			Array.isArray(chatMessages) && chatMessages.length > 0
				? chatMessages
						?.map((chat: any) => ({
							type: "msg",
							id: chat?.id,
							chat_id: chat?.chat_id,
							message: chat?.message,
							timestamp: chat?.updated_at,
							incoming: chat.sender.id !== userInfo?.id,
							outgoing: chat.sender.id === userInfo?.id,
						}))
						.sort(
							(a: any, b: any) =>
								new Date(a.timestamp).getTime() -
								new Date(b.timestamp).getTime(),
						)
				: [];

		// Deduplicate messages by id
		const messageIds = new Set(chatLog.map((msg) => msg.id));
		// @ts-ignore
		const uniqueMessages = formattedMessages.filter(
			(msg) => !messageIds.has(msg.id),
		);

		const newChatLog = introMessage
			? [introMessage, ...formattedMessages]
			: formattedMessages;

		// if (formattedMessages.length > 0) {
		// 	dispatch(setChatLog(newChatLog));
		// } else {
		// 	dispatch(setChatLog([introMessage, ...(chatLog.slice(1) || [])]));
		// }

		dispatch(setChatLog(newChatLog));
	}, [activeChat, chatMessages, userInfo?.id, dispatch]);

	// Only scroll to the bottom if the userInfo is already near the bottom or if a new message is added by the current userInfo.

	// useEffect(() => {
	// 	if (elemRef.current) {
	// 		const container = elemRef.current.parentElement;
	// 		if (container) {
	// 			const isAtBottom =
	// 				container.scrollHeight - container.scrollTop <=
	// 				container.clientHeight + 100; // 100px threshold
	// 			if (isAtBottom) {
	// 				elemRef.current.scrollIntoView({ behavior: "smooth", block: "end" });
	// 			}
	// 		}
	// 	}
	// }, [chatLog]);

	useEffect(() => {
		if (elemRef.current) {
			elemRef.current.scrollIntoView({
				behavior: "smooth",
				block: "end",
			});
		}
	}, [chatLog]);

	return (
		<>
			<div className="relative pt-3 w-full overflow-hidden bg-background shadow-inner">
				<div className="size-full overflow-y-auto px-3 pb-2 chat-container pt-3">
					{chatLog?.length > 0 &&
						chatLog.map((chat: any, idx: number) => {
							if (chat && "timestamp" in chat) {
								return <Chat key={`${chat.timestamp}-${idx}`} chat={chat} />;
							} else {
								// Handle other cases or return null if necessary
								return <Chat key={idx} chat={chat as MessageType} />;
							}
						})}

					<div ref={elemRef} className="size-1" />
				</div>
			</div>
		</>
	);
}
export default ChatBody;
