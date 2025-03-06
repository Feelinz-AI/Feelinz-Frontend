import { useEffect, useRef } from "react";
import { useAppSelector, useAppDispatch } from "@/types";

import { useAuth } from "@/context/AuthContext";
import { ChatProps } from "@/types/api";
import { setChatLog } from "@/redux/features/chatSlice";
import { Lock } from "@/constants/icons";
import { Link } from "react-router-dom";
import Chat from "./chat";
import CustomIcon from "@/components/reuseables/CustomIcon";
import echo from "@/lib/pusher";

function ChatBody({ chats }: { chats: any }) {
	const { chatLog, selectedChat } = useAppSelector((state) => state.chat);
	const { user } = useAuth();

	const dispatch = useAppDispatch();
	const elemRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		if (!selectedChat) return;

		const channel = echo.private(`chat.${selectedChat.id}`);

		channel.listen("MessageSent", (event: any) => {
			const newMessage = {
				type: "msg",
				message: event.message,
				attachments: event?.attachments
					? event?.attachments?.map((i: any) => i?.url)
					: null,
				incoming: event?.user_id !== user?.userId,
				outgoing: event?.user_id === user?.userId,
				timestamp: event?.updated_at,
			};
			dispatch(setChatLog((prev: any) => [...prev, newMessage]));
		});

		return () => {
			channel.stopListening("MessageSent");
		};
	}, [selectedChat]);

	useEffect(() => {
		if (chats && chats.length > 0) {
			// @ts-ignore
			const chatArray = chats
				?.map((chat: any) => ({
					type: "msg",
					chat_id: chat?.chat_id,
					message: chat?.message,
					attachments: chat?.attachments
						? chat?.attachments?.map((i: any) => i?.url)
						: null,
					incoming: chat?.user_id !== user?.userId,
					outgoing: chat?.user_id === user?.userId,
					timestamp: chat?.updated_at,
				}))
				.sort(
					(a: any, b: any) =>
						new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
				);

			// dispatch(setChatLog(chatArray));
		}
	}, [chats, user?.userId]);

	useEffect(() => {
		elemRef?.current &&
			elemRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
	}, [chatLog]);

	useEffect(() => {
		const introMessage = `This chat’s opened because you have indicated to learn more about ${
			selectedChat?.username || "Blessing"
		}. To learn much more about ${
			selectedChat?.username || "Blessing"
		}, you will have to go through her full profile & by chatting with her, you will have to get consent from her as a demure gentlemen😉. You can make this request by simply sending her a message below which she will receive if she is online within the next 24 hours to see your request to chat and she accepts. Good luck! 🙂`;

		const chat = {
			type: "intro-msg",
			message: introMessage,
			incoming: "true",
			timestamp: Date.now(),
		};

		const chatArray = [{ ...chat, loading: false }];

		!selectedChat && dispatch(setChatLog(chatArray));
	}, [selectedChat]);

	return (
		<>
			<div className="relative pt-3 flex w-full flex-1 flex-col overflow-hidden bg-background shadow-inner">
				{!selectedChat && (
					<div className="row-flex mb-1.5">
						<Link to={`/profile/${selectedChat?.username}`} className="badge">
							<p className="font-medium mt-px">Blessing's Full Profile</p>

							<CustomIcon icon={Lock} iconSize={"sm"} />
						</Link>
					</div>
				)}

				<div className="size-full overflow-y-auto px-3 pb-2 chat-container pt-3">
					{/* {selectedChat && */}
					{chatLog?.length > 0 &&
						chatLog?.map((chat: any, idx: number) => {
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
