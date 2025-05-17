import { useEffect, useRef } from "react";
import { useAppSelector, useAppDispatch } from "@/types";

import { useAuth } from "@/context/AuthContext";
import { ChatProps } from "@/types/api";
import { setChatLog } from "@/redux/features/chatSlice";
import { Lock } from "@/constants/icons";
import { Link } from "react-router-dom";
import { cn, showToast } from "@/lib/utils";
import Chat from "./chat";
import CustomIcon from "@/components/reuseables/CustomIcon";
import echo from "@/lib/pusher";

function ChatBody({
	chats,
	chatMessages,
	activeChatIndex,
}: {
	chats: UserChats[];
	chatMessages: any;
	activeChatIndex: number;
}) {
	const { chatLog } = useAppSelector((state) => state.chat);
	const { user } = useAuth();
	const activeChat = chats[activeChatIndex];

	const dispatch = useAppDispatch();
	const elemRef = useRef<HTMLDivElement>(null);

	// Real-time messaging with Pusher
	useEffect(() => {
		if (!activeChat || !user || !sessionStorage.getItem("feelingz-token")) {
			if (!sessionStorage.getItem("feelingz-token")) {
				showToast("error", "Authentication token missing");
			}
			return;
		}

		let channel: any;

		try {
			channel = echo.private(`private-chat.${activeChat?.chat_id}`);

			channel.error((error: any) => {
				const message = error?.message || "Failed to connect to chat channel";
				console.error("Pusher subscription error:", error, message);
			});

			channel.listen(".MessageSent", (event: any) => {
				console.log("EVENT", event);
				const newMessage: MessageType = {
					id: event.id,
					chat_id: activeChat?.chat_id,
					message: event.message,
					// attachments: event?.attachments || [],
					// incoming: event.user_id !== user.userId,
					// outgoing: event.user_id === user.userId,
					// timestamp: event.updated_at,
					// status: activeChat?.is_consented ? "sent" : "pending",
				};

				// Only add message if consented or outgoing
				// if (activeChat?.is_consented || newMessage.outgoing) {
				if (activeChat?.is_consented) {
					dispatch(setChatLog([...chatLog, newMessage]));
				}
			});

			return () => {
				channel.stopListening("MessageSent");
				echo.leave(`chat.${activeChat?.chat_id}`);
			};
		} catch (error: any) {
			const message = error?.message || "Failed to connect to chat channel";
			console.error("Pusher subscription error:", error, message);
		}
	}, [activeChat, user, chatLog, dispatch]);

	// useEffect(() => {
	// 	if (!selectedChat) return;

	// 	const channel = echo.private(`chat.${selectedChat.id}`);

	// 	channel.listen("MessageSent", (event: any) => {
	// 		const newMessage = {
	// 			type: "msg",
	// 			message: event.message,
	// 			attachments: event?.attachments
	// 				? event?.attachments?.map((i: any) => i?.url)
	// 				: null,
	// 			incoming: event?.user_id !== user?.userId,
	// 			outgoing: event?.user_id === user?.userId,
	// 			timestamp: event?.updated_at,
	// 		};
	// 		dispatch(setChatLog((prev: any) => [...prev, newMessage]));
	// 	});

	// 	return () => {
	// 		channel.stopListening("MessageSent");
	// 	};
	// }, [selectedChat]);

	// useEffect(() => {
	// 	if (chats && chats.length > 0) {
	// 		// @ts-ignore
	// 		const chatArray = chats
	// 			?.map((chat: any) => ({
	// 				type: "msg",
	// 				chat_id: chat?.chat_id,
	// 				message: chat?.message,
	// 				attachments: chat?.attachments
	// 					? chat?.attachments?.map((i: any) => i?.url)
	// 					: null,
	// 				incoming: chat?.user_id !== user?.userId,
	// 				outgoing: chat?.user_id === user?.userId,
	// 				timestamp: chat?.updated_at,
	// 			}))
	// 			.sort(
	// 				(a: any, b: any) =>
	// 					new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
	// 			);

	// 		// dispatch(setChatLog(chatArray));
	// 	}
	// }, [chats, user?.userId]);

	// useEffect(() => {
	// 	const introMessage = `This chat’s opened because you have indicated to learn more about ${
	// 		selectedChat?.username || "Blessing"
	// 	}. To learn much more about ${
	// 		selectedChat?.username || "Blessing"
	// 	}, you will have to go through her full profile & by chatting with her, you will have to get consent from her as a demure gentlemen😉. You can make this request by simply sending her a message below which she will receive if she is online within the next 24 hours to see your request to chat and she accepts. Good luck! 🙂`;

	// 	const chat = {
	// 		type: "intro-msg",
	// 		message: introMessage,
	// 		incoming: "true",
	// 		timestamp: Date.now(),
	// 	};

	// 	const chatArray = [{ ...chat, loading: false }];

	// 	!selectedChat && dispatch(setChatLog(chatArray));
	// }, [selectedChat]);

	// Initialize chat log and intro message
	useEffect(() => {
		const introMessage = {
			id: "intro",
			chat_id: activeChat?.chat_id,
			message: `This chat’s opened because you have indicated to learn more about ${activeChat?.other_user?.first_name}. To learn more, send a message to request consent. If ${activeChat?.other_user?.first_name} accepts within 24 hours, you can view their full profile and chat. Good luck! 🙂`,
			incoming: true,
			outgoing: false,
			timestamp: activeChat?.created_at,
			status: "sent",
		};

		// const chatMessages = activeChat?.messages?.map((msg: any) => ({
		// 	...msg,
		// 	incoming: msg.outgoing ? false : true,
		// 	outgoing: msg.outgoing,
		// }));

		// const chatMessages = Array.isArray(activeChat?.messages)
		const chat_messages = Array.isArray(chatMessages)
			? chatMessages
					?.filter((chat: any) => chat?.consented) // Only show consented or outgoing messages
					?.map((chat: any) => ({
						type: "msg",
						chat_id: chat?.chat_id,
						message: chat?.message,
						timestamp: chat?.updated_at,
						// attachments: chat?.attachments
						// 	? chat?.attachments?.map((i: any) => i?.url)
						// 	: null,
						// incoming: chat?.user_id !== user?.userId,
						// outgoing: chat?.user_id === user?.userId,
					}))
					.sort(
						(a: any, b: any) =>
							new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
					)
			: [];

		dispatch(setChatLog([introMessage, ...chat_messages]));
	}, [activeChat, dispatch, user?.userId]);

	useEffect(() => {
		elemRef?.current &&
			elemRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
	}, [chatLog]);

	// Handle consent on first incoming message
	// useEffect(() => {
	// 	if (
	// 		activeChat &&
	// 		!activeChat?.consented &&
	// 		chatLog.some((msg) => msg.incoming)
	// 	) {
	// 		consentToChat({ chat_id: activeChat?.id, consent: true });
	// 	}
	// }, [activeChat, chatLog, consentToChat]);

	return (
		<>
			<div className="relative pt-3 flex w-full flex-1 flex-col overflow-hidden bg-background shadow-inner">
				{activeChat && (
					<div className="row-flex mb-1.5 px-3">
						<Link
							to={`/profile/${activeChat?.other_user?.id}`}
							className={cn(
								"badge",
								!activeChat?.is_consented && "pointer-events-none opacity-50"
							)}
						>
							<p className="font-medium mt-px">
								{activeChat?.other_user?.first_name
									? `${activeChat?.other_user?.first_name}'s Full Profile`
									: "Unknown"}
							</p>
							<CustomIcon icon={Lock} iconSize="sm" />
						</Link>
					</div>
				)}

				<div className="size-full overflow-y-auto px-3 pb-2 chat-container pt-3">
					{chatLog?.length > 0 &&
						chatLog.map((chat: any, idx: number) => {
							if ("timestamp" in chat) {
								return <Chat key={chat.timestamp} chat={chat} />;
							} else if (!("loading" in chat) || !chat.loading) {
								// Handle other cases or return null if necessary
								return <Chat key={idx} chat={chat as ChatProps} />;
							}
						})}

					<div ref={elemRef} className="size-1" />
				</div>
			</div>
		</>
	);
}
export default ChatBody;
