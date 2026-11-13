import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { showToast } from "@/lib/utils";
import { Close } from "@/constants/icons";
import { Modal } from "@/components/ui/components/Modal";
import { useBlockUser, useDeleteChat } from "@/server/actions/chat/useChat";
import { useAppDispatch, useAppSelector } from "@/types";
import { setChatLog } from "@/redux/features/chatSlice";
import { useAuth } from "@/context/AuthContext";
import { ReportForm } from "./chat-header";
import { mockDiscoveryProfiles } from "@/constants/data";
import { formatRemainingChatCountdown } from "@/lib";
import echo from "@/lib/pusher";
import Chat from "./chat";
import ChatInput from "./chat-input";
import InfoModal from "../_components/info-modal";
import CustomIcon from "@/components/reuseables/CustomIcon";
import BackArrow from "@/components/reuseables/BackArrow";

interface ConversationViewProps {
	activeChat: UserChats;
	chats?: UserChats[];
	chatMessages: MessageResponseType[];
	activeChatIndex?: number;
	setActiveChatIndex?: (index: number) => void;
}

function ConversationView({ activeChat, chatMessages }: ConversationViewProps) {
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

	const formattedMessages: MessageType[] = useMemo(() => {
		if (!Array.isArray(chatMessages) || chatMessages.length === 0) return [];
		return (chatMessages as MessageResponseType[])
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
			);
	}, [chatMessages, user?.userId]);

	useEffect(() => {
		if (!activeChat) return;
		dispatch(setChatLog(formattedMessages));
	}, [activeChat, formattedMessages, dispatch]);

	const currentChatLog = useMemo(() => {
		if (
			chatLog.length > 0 &&
			chatLog.every((m) => !m.chat_id || m.chat_id === activeChat?.chat_id)
		) {
			return chatLog;
		}
		return formattedMessages;
	}, [chatLog, activeChat?.chat_id, formattedMessages]);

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
		otherUserGender === "male"
			? "View his profile"
			: otherUserGender === "female"
				? "View her profile"
				: "View profile";
	const pendingConsentMessage =
		otherUserGender === "male"
			? "The rest is his"
			: otherUserGender === "female"
				? "The rest is hers"
				: "";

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
			<div className="w-full bg-amber-100/80 text-foreground text-xs sm:text-sm px-4 py-2 text-center font-normal">
				A conversation, on your terms.
			</div>

			<div className="flex-shrink-0 w-full bg-background border-b border-border/80 z-20 flex items-center pt-3 pb-4 px-4">
				<BackArrow onHandleGoBack={() => navigate("/chat")} />

				<div className="flex-1 flex flex-col items-center justify-center text-center">
					<h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
						{otherUserName}
					</h1>

					<div className="flex items-center justify-center gap-6 mt-1.5 text-xs sm:text-sm font-medium text-foreground">
						{!isPendingConsent && (
							<button
								type="button"
								onClick={handleViewProfile}
								className="underline underline-offset-4 hover:opacity-80 transition-opacity cursor-pointer"
							>
								{viewProfileLabel}
							</button>
						)}

						<button
							type="button"
							onClick={() => setShowOptionsModal(true)}
							className="underline underline-offset-4 hover:opacity-80 transition-opacity cursor-pointer"
						>
							Chat options
						</button>
					</div>
				</div>
			</div>

			{!isPendingConsent && (
				<div className="w-full bg-amber-100/60 border-y border-warning-border/30 py-1.5 px-4 text-center text-xs sm:text-sm text-foreground font-normal">
					{/* <div className="w-full bg-warning-bg/40 border-y border-warning-border/30 py-1.5 px-4 text-center text-xs sm:text-sm text-foreground font-normal"> */}
					{formatRemainingChatCountdown(activeChat?.expires_at)}
				</div>
			)}

			<div className="flex-1 w-full overflow-y-auto px-4 py-4 sm:py-6">
				<div className="max-w-2xl mx-auto w-full flex flex-col">
					{currentChatLog.map((chat) => (
						<Chat key={chat.id} chat={chat} />
					))}
					{isPendingConsent && currentChatLog.some((m) => m.outgoing) && (
						<div className="py-6 text-center text-sm font-medium text-foreground leading-relaxed">
							<p>One message sent.</p>
							<p>{pendingConsentMessage}</p>
						</div>
					)}
					<div ref={messagesEndRef} />
				</div>
			</div>

			<ChatInput activeChat={activeChat} />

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
