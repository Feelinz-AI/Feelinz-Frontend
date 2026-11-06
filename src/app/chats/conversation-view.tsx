import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { cn, showToast } from "@/lib/utils";
import { calculateTimeLeft } from "@/lib";
import { ArrowBack, Close } from "@/constants/icons";
import CustomIcon from "@/components/reuseables/CustomIcon";
import { Modal } from "@/components/ui/components/Modal";
import InfoModal from "../_components/info-modal";
import { useBlockUser, useDeleteChat } from "@/server/actions/chat/useChat";
import { useAppDispatch, useAppSelector } from "@/types";
import { setChatLog } from "@/redux/features/chatSlice";
import { useAuth } from "@/context/AuthContext";
import Chat from "./chat";
import ChatInput from "./chat-input";
import { ReportForm } from "./chat-header";
import echo from "@/lib/pusher";
import { mockDiscoveryProfiles } from "@/constants/data";

interface ConversationViewProps {
	activeChat: UserChats;
	chats: UserChats[];
	chatMessages: MessageResponseType[];
	activeChatIndex: number;
	setActiveChatIndex: (index: number) => void;
}

const getOutgoingMessage = (name: string) =>
	`${name} is now aware you would like to chat with them. Now we wait... for them to respond to your chat request. We hope this is the start of something special... good luck! 😊`;

const getIncomingMessage = (name: string) =>
	`${name} would like to have a chat with you. Rest assured any messages they send would not be delivered to you except you accept the chat request. To accept a chat request, simply type and send a message and ${name} will get your message and would then be able to chat. If you are not interested in chatting with ${name}, you can simply ignore this message and wait for it to auto-delete in a few hours, or you can delete it yourself right away. Consider checking out ${name}'s profile before making a decision. Good luck!`;

function formatRemainingCountdown(expiresAt: string | null) {
	if (!expiresAt) return "Expired";
	const diffMs = new Date(expiresAt).getTime() - Date.now();
	if (diffMs <= 0) return "Expired";
	const hours = Math.floor(diffMs / (1000 * 60 * 60));
	const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
	const seconds = Math.floor((diffMs % (1000 * 60)) / 1000);
	const pad = (n: number) => n.toString().padStart(2, "0");
	return `${pad(hours)}:${pad(minutes)}:${pad(seconds)} remaining`;
}

function ConversationView({
	activeChat,
	chats,
	chatMessages,
	activeChatIndex,
	setActiveChatIndex,
}: ConversationViewProps) {
	const navigate = useNavigate();
	const dispatch = useAppDispatch();
	const { user } = useAuth();
	const { chatLog } = useAppSelector((state) => state.chat);

	const [showOptionsModal, setShowOptionsModal] = useState(false);
	const [activeActionModal, setActiveActionModal] = useState<
		"delete" | "block" | "report" | null
	>(null);

	const { mutateAsync: deleteChat } = useDeleteChat();
	const { mutateAsync: blockUser } = useBlockUser();

	const [, setTick] = useState(0);
	useEffect(() => {
		const interval = setInterval(() => setTick((t) => t + 1), 1000);
		return () => clearInterval(interval);
	}, []);

	const messagesEndRef = useRef<HTMLDivElement>(null);

	const otherUserName = useMemo(() => {
		return (
			activeChat?.other_user?.first_name ||
			activeChat?.other_user?.name?.split(" ")[0] ||
			activeChat?.other_user?.name ||
			"User"
		);
	}, [activeChat]);

	const systemMessage = useMemo(() => {
		if (!activeChat || !user) return null;
		const isChatInitiator = activeChat.other_user.id !== user.userId;
		return isChatInitiator
			? getOutgoingMessage(otherUserName)
			: getIncomingMessage(otherUserName);
	}, [activeChat, user, otherUserName]);

	useEffect(() => {
		if (!activeChat) return;

		const introMessage: MessageType | null = systemMessage
			? {
					type: "msg",
					id: `intro-${activeChat.chat_id}`,
					chat_id: activeChat.chat_id,
					message: systemMessage,
					incoming: true,
					outgoing: false,
					timestamp: activeChat.created_at,
					status: "pending",
				}
			: null;

		const formattedMessages: MessageType[] =
			Array.isArray(chatMessages) && chatMessages.length > 0
				? (chatMessages as MessageResponseType[])
						.map((chat) => ({
							type: "msg" as const,
							id: String(chat?.id),
							chat_id: chat?.chat_id,
							message: chat?.message,
							timestamp: chat?.updated_at || chat?.created_at,
							incoming:
								(chat as unknown as { sender?: { id: string } }).sender?.id !==
									user?.userId && chat.sender_id !== user?.userId,
							outgoing:
								(chat as unknown as { sender?: { id: string } }).sender?.id ===
									user?.userId || chat.sender_id === user?.userId,
						}))
						.sort(
							(a, b) =>
								new Date(a.timestamp || 0).getTime() -
								new Date(b.timestamp || 0).getTime(),
						)
				: [];

		const newChatLog = introMessage
			? [introMessage, ...formattedMessages]
			: formattedMessages;

		dispatch(setChatLog(newChatLog));
	}, [activeChat, chatMessages, user?.userId, systemMessage, dispatch]);

	useEffect(() => {
		if (!activeChat || !user) return;
		const channelName = `chat.${activeChat.chat_id}`;
		try {
			const channel = echo.private(channelName);

			channel.listen(
				"ChatMessageSent",
				(event: {
					id: string | number;
					chat_id: string;
					content?: string;
					message?: string;
					sender_id: string;
					created_at?: string;
				}) => {
					const newMessage: MessageType = {
						type: "msg",
						id: String(event.id),
						chat_id: event.chat_id,
						message: event.content || event.message || "",
						incoming: event.sender_id !== user.userId,
						outgoing: event.sender_id === user.userId,
						timestamp: event.created_at,
					};

					if (event.sender_id !== user.userId) {
						dispatch(setChatLog([...chatLog, newMessage]));
					}
				},
			);
		} catch (error) {
			void error;
		}
	}, [activeChat, user, chatLog, dispatch]);

	useEffect(() => {
		messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
	}, [chatLog]);

	const isPendingConsent =
		activeChat?.status === "pending" || activeChat?.is_consented === false;

	const otherUserGender = useMemo(() => {
		const directGender = (activeChat?.other_user as { gender?: string })
			?.gender;
		if (directGender) return directGender.toLowerCase();

		const foundProfile = mockDiscoveryProfiles.find(
			(p) =>
				p.id === activeChat?.other_user?.id ||
				p.userId === activeChat?.other_user?.id,
		);
		if (foundProfile?.gender) return foundProfile.gender.toLowerCase();

		if (user?.gender) {
			return user.gender.toLowerCase() === "female" ? "male" : "female";
		}
		return "female";
	}, [activeChat?.other_user, user?.gender]);

	const viewProfileLabel =
		otherUserGender === "male" ? "View his profile" : "View her profile";

	const handleViewProfile = () => {
		if (!activeChat) return;
		if (isPendingConsent) {
			showToast("info", `${otherUserName} is yet to provide consent`);
		} else {
			navigate(`/profile/${activeChat.other_user.id}/${activeChat.chat_id}`);
		}
	};

	return (
		<div className="size-full flex flex-col bg-background overflow-hidden relative">
			<div className="flex-shrink-0 w-full bg-background border-b border-border/80 z-20">
				<div className="w-full bg-chat-background flex items-center border-b border-border/60">
					<button
						type="button"
						onClick={() => navigate("/chat")}
						className="px-3.5 py-2.5 text-foreground-100 hover:text-foreground flex items-center gap-1.5 text-xs sm:text-sm font-medium border-r border-input-100 transition flex-shrink-0"
						title="Back to conversation slots"
					>
						<CustomIcon icon={ArrowBack} className="size-4" />
						<span>All Chats</span>
					</button>

					<ul className="row-flex-start w-full overflow-x-auto overflow-y-clip remove-scrollbar">
						{chats.map((chat, idx) => {
							const isActive = activeChatIndex === idx;
							const { hours, minutes, unit } = calculateTimeLeft(
								chat.created_at,
								chat.expires_at,
							);

							return (
								<li
									key={chat.chat_id}
									onClick={() => {
										setActiveChatIndex(idx);
										localStorage.setItem("activeChatIndex", idx.toString());
										navigate(`/chat/${chat.chat_id}`);
									}}
									className={cn(
										"py-2 px-3 sm:px-4 flex-1 h-full flex-shrink-0 min-w-[130px] border-l first:border-l-0 border-input-100 row-flex-start gap-2 cursor-pointer transition select-none",
										isActive
											? "bg-background border-b-2 border-b-primary font-medium"
											: "opacity-80 hover:opacity-100",
									)}
								>
									<span className="text-xs sm:text-sm truncate">
										{chat.other_user.first_name || chat.other_user.name}
									</span>
									<span className="text-[11px] text-foreground-100 whitespace-nowrap">
										{unit === "hours" && hours > 0
											? `${hours}h left`
											: `${minutes}m left`}
									</span>
								</li>
							);
						})}
					</ul>
				</div>

				<div className="py-3 px-4 flex flex-col items-center justify-center text-center">
					<h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
						{otherUserName}
					</h1>

					<div className="flex items-center gap-6 mt-1.5 text-xs sm:text-sm font-medium text-foreground">
						<button
							type="button"
							onClick={handleViewProfile}
							className="underline underline-offset-4 hover:opacity-80 transition-opacity cursor-pointer"
						>
							{viewProfileLabel}
						</button>

						<button
							type="button"
							onClick={() => setShowOptionsModal(true)}
							className="underline underline-offset-4 hover:opacity-80 transition-opacity cursor-pointer"
						>
							Chat options
						</button>
					</div>
				</div>

				<div className="w-full bg-warning-bg/40 border-y border-warning-border/30 py-1.5 px-4 text-center text-xs sm:text-sm text-foreground font-normal">
					{isPendingConsent ? (
						<span className="italic text-foreground-100">
							The rest is hers.
						</span>
					) : (
						formatRemainingCountdown(activeChat?.expires_at)
					)}
				</div>
			</div>

			<div className="flex-1 w-full overflow-y-auto px-4 py-4 sm:py-6">
				<div className="max-w-2xl mx-auto w-full flex flex-col">
					{chatLog.map((chat) => (
						<Chat key={chat.id} chat={chat} />
					))}
					<div ref={messagesEndRef} />
				</div>
			</div>

			<div className="flex-shrink-0 w-full z-20">
				<ChatInput activeChat={activeChat} />
			</div>

			<Modal
				openModal={showOptionsModal}
				setOpenModal={() => setShowOptionsModal(false)}
			>
				<div className="p-6 sm:p-8 flex flex-col items-center text-center relative max-w-sm mx-auto">
					<button
						type="button"
						onClick={() => setShowOptionsModal(false)}
						className="absolute top-4 right-4 text-foreground-100 hover:text-foreground transition p-1"
						aria-label="Close options"
					>
						<CustomIcon icon={Close} className="size-5" />
					</button>

					<h2 className="text-xl font-bold text-foreground mb-6">
						Conversation options
					</h2>

					<div className="flex flex-col gap-4 w-full">
						<button
							type="button"
							onClick={() => {
								setShowOptionsModal(false);
								setActiveActionModal("delete");
							}}
							className="font-bold text-sm sm:text-base text-foreground underline underline-offset-4 hover:opacity-80 transition"
						>
							End conversation
						</button>

						<button
							type="button"
							onClick={() => {
								setShowOptionsModal(false);
								setActiveActionModal("block");
							}}
							className="font-bold text-sm sm:text-base text-foreground underline underline-offset-4 hover:opacity-80 transition"
						>
							Block
						</button>

						<button
							type="button"
							onClick={() => {
								setShowOptionsModal(false);
								setActiveActionModal("report");
							}}
							className="font-bold text-sm sm:text-base text-foreground underline underline-offset-4 hover:opacity-80 transition"
						>
							Report
						</button>
					</div>
				</div>
			</Modal>

			<Modal openModal={Boolean(activeActionModal)}>
				{activeActionModal === "report" ? (
					<ReportForm
						activeChat={activeChat}
						closeModal={() => setActiveActionModal(null)}
					/>
				) : (
					<InfoModal
						description={
							activeActionModal === "delete"
								? `Are you sure you want to end your conversation with ${otherUserName}?`
								: activeActionModal === "block"
									? `Are you sure you want to block ${otherUserName}? They will not appear in your Serendipitous Seven again.`
									: ""
						}
						action={async () => {
							const data = {
								chat_id: activeChat.chat_id,
							};
							if (activeActionModal === "delete") {
								await deleteChat(data);
								navigate("/chat");
							} else if (activeActionModal === "block") {
								await blockUser(data);
								navigate("/chat");
							}
							setActiveActionModal(null);
						}}
						actionText={
							activeActionModal === "delete" ? "End conversation" : "Block"
						}
						cancelText="Cancel"
						closeModal={() => setActiveActionModal(null)}
					/>
				)}
			</Modal>
		</div>
	);
}

export default ConversationView;
