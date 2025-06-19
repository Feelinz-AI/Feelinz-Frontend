import { useEffect, useRef } from "react";
import { useAppSelector, useAppDispatch } from "@/types";
import { useAuth } from "@/context/AuthContext";
import { setChatLog } from "@/redux/features/chatSlice";
import { LockIcon, UnLockIcon } from "@/constants/icons";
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
	chatMessages: MessageResponseType[];
	activeChatIndex: number;
}) {
	const { chatLog } = useAppSelector((state) => state.chat);
	const { user } = useAuth();
	const activeChat = chats[activeChatIndex];

	const dispatch = useAppDispatch();
	const elemRef = useRef<HTMLDivElement>(null);

	// Real-time messaging with Reverb
	useEffect(() => {
		if (!activeChat || !user || !sessionStorage.getItem("feelingz-token")) {
			if (!sessionStorage.getItem("feelingz-token")) {
				showToast(
					"error",
					"Authentication token missing. Please log in again."
				);
			}
			return;
		}

		const channelName = `chat.${activeChat.chat_id}`;
		let channel: any;
		try {
			channel = echo.private(channelName);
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
					type: "msg",
					id: event.id,
					chat_id: event.chat_id,
					message: event.content,
					incoming: event.sender_id !== user.userId,
					outgoing: event.sender_id === user.userId,
					timestamp: event.created_at,
					// attachments: event?.attachments || [],
				};

				// Only add message if consented or outgoing - if (activeChat?.is_consented)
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
			console.log(`Unsubscribing from ${channelName}`);
			channel && channel.stopListening("ChatMessageSent");
			echo.leave(channelName);
		};
	}, [activeChat, user]);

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

		const chat_messages =
			Array.isArray(chatMessages) && chatMessages?.length > 0
				? chatMessages
						?.map((chat: any) => ({
							type: "msg",
							id: chat?.id,
							chat_id: chat?.chat_id,
							message: chat?.message,
							timestamp: chat?.updated_at,
							incoming: chat.sender.id !== user?.userId,
							outgoing: chat.sender.id === user?.userId,
						}))
						.sort(
							(a: any, b: any) =>
								new Date(a.timestamp).getTime() -
								new Date(b.timestamp).getTime()
						)
				: [];

		dispatch(setChatLog([introMessage, ...chat_messages]));
	}, [activeChat, chatMessages, user?.userId]);

	useEffect(() => {
		elemRef?.current &&
			elemRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
	}, [chatLog]);

	// Handle consent on first incoming message
	// useEffect(() => {
	// 	if (
	// 		activeChat &&
	// 		!activeChat.consented &&
	// 		chatLog.some((msg) => msg.incoming)
	// 	) {
	// 		consentToChat({ chat_id: activeChat.id, consent: true });
	// 	}
	// }, [activeChat, chatLog, consentToChat]);

	console.log("CHAT LOG", chatLog);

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
							<CustomIcon
								icon={activeChat?.status === "pending" ? LockIcon : UnLockIcon}
								iconSize="sm"
							/>
						</Link>
					</div>
				)}

				<div className="size-full overflow-y-auto px-3 pb-2 chat-container pt-3">
					{chatLog?.length > 0 &&
						chatLog.map((chat: any, idx: number) => {
							if ("timestamp" in chat) {
								return <Chat key={`${chat.timestamp}-${idx}`} chat={chat} />;
							} else if (!("loading" in chat) || !chat.loading) {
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
