import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import dayjs from "dayjs";
import { showToast } from "@/lib/utils";
import { Close } from "@/constants/icons";
import { Modal } from "@/components/ui/components/Modal";
import { useBlockUser, useDeleteChat } from "@/server/actions/chat/useChat";
import { useAppDispatch, useAppSelector } from "@/types";
import { setChatLog } from "@/redux/features/chatSlice";
// import { mockDiscoveryProfiles } from "@/constants/data";
import { formatRemainingChatCountdown, getFullName } from "@/lib";
import { DISCOVERY_SESSION_NAME } from "@/constants/data";
import { ReportForm } from "./form-report-user";
import echo from "@/lib/pusher";
import Chat from "./chat";
import ChatInput from "./chat-input";
import InfoModal from "../_components/info-modal";
import CustomIcon from "@/components/reuseables/CustomIcon";
import BackArrow from "@/components/reuseables/BackArrow";
import useUser from "@/hooks/useUser";
import useIntervalTick from "@/hooks/useIntervalTick";

interface ConversationViewProps {
	activeChat: UserChats;
	chats?: UserChats[];
	chatMessages: MessageResponseType[];
	isMessagesLoading?: boolean;
	activeChatIndex?: number;
	setActiveChatIndex?: (index: number) => void;
}

function ConversationView({
	activeChat,
	chatMessages,
	isMessagesLoading = false,
}: ConversationViewProps) {
	const navigate = useNavigate();
	const dispatch = useAppDispatch();
	const { userInfo } = useUser();
	const { chatLog } = useAppSelector((state) => state.chat);

	const [showOptionsModal, setShowOptionsModal] = useState(false);
	const [activeActionModal, setActiveActionModal] = useState<
		"delete" | "block" | "report" | null
	>(null);

	const { mutateAsync: deleteChat, isPending: isDeletingChat } =
		useDeleteChat();
	const { mutateAsync: blockUser, isPending: isBlockingUser } = useBlockUser();
	const isActionLoading = isDeletingChat || isBlockingUser;

	useIntervalTick();

	const messagesEndRef = useRef<HTMLDivElement>(null);
	const prevChatIdRef = useRef<string | null>(null);

	const otherUserName = useMemo(() => {
		return getFullName(activeChat?.other_user, "User");
	}, [activeChat]);

	const formattedMessages: MessageType[] = useMemo(() => {
		if (!Array.isArray(chatMessages) || chatMessages.length === 0) return [];
		return (chatMessages as MessageResponseType[])
			.map((chat) => {
				const senderId = chat.sender?.id;
				return {
					id: String(chat?.id),
					chat_id: chat?.chat_id,

					type: "text" as const,
					message: chat?.message,

					incoming: senderId !== userInfo?.id,
					outgoing: senderId === userInfo?.id,
					timestamp: chat?.created_at || chat?.updated_at,
				};
			})
			.sort(
				(a, b) =>
					new Date(a.timestamp || 0).getTime() -
					new Date(b.timestamp || 0).getTime(),
			);
	}, [chatMessages, userInfo?.id]);

	console.log("formattedMessages", formattedMessages, chatMessages);

	useEffect(() => {
		if (!activeChat) return;
		const isChatChanged = prevChatIdRef.current !== activeChat.chat_id;
		prevChatIdRef.current = activeChat.chat_id;

		if (isChatChanged || formattedMessages.length > 0) {
			dispatch(setChatLog(formattedMessages));
		}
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
		if (!activeChat || !userInfo) return;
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
						id: String(event.id),
						chat_id: event.chat_id,
						message: event.content || event.message || "",
						type: "text",

						incoming: event.sender_id !== userInfo.id,
						outgoing: event.sender_id === userInfo.id,
						timestamp: event.created_at || "",
					};

					if (event.sender_id !== userInfo.id) {
						dispatch(setChatLog([...chatLog, newMessage]));
					}
				},
			);
		} catch (error) {
			void error;
		}
	}, [activeChat, userInfo, chatLog, dispatch]);

	useEffect(() => {
		messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
	}, [chatLog]);

	const isPendingConsent =
		activeChat?.status === "pending" || activeChat?.is_consented === false;

	const otherUserGender = useMemo(() => {
		const directGender = (activeChat?.other_user as { gender?: string })
			?.gender;
		if (directGender) return directGender.toLowerCase();

		// const foundProfile = mockDiscoveryProfiles.find(
		// 	(p) =>
		// 		p.id === activeChat?.other_user?.id ||
		// 		p.id === activeChat?.other_user?.id,
		// );
		// if (foundProfile?.gender) return foundProfile.gender.toLowerCase();

		if (userInfo?.gender) {
			return userInfo.gender.toLowerCase() === "female" ? "male" : "female";
		}
		return "female";
	}, [activeChat?.other_user, userInfo?.gender]);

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

	const hasSentOpeningMessage =
		isPendingConsent && currentChatLog.some((m) => m.outgoing);
	const isLocked = hasSentOpeningMessage;

	const groupedMessages = useMemo(() => {
		const groups: {
			dateKey: string;
			label: string;
			messages: MessageType[];
		}[] = [];
		const today = dayjs().startOf("day");

		for (const msg of currentChatLog) {
			const parsed = msg.timestamp ? dayjs(msg.timestamp) : null;
			const msgDay =
				parsed && parsed.isValid() ? parsed.startOf("day") : today;
			const dateKey = msgDay.format("YYYY-MM-DD");

			let label: string;
			if (msgDay.isSame(today, "day")) {
				label = "Today";
			} else if (msgDay.isSame(today.subtract(1, "day"), "day")) {
				label = "Yesterday";
			} else if (today.diff(msgDay, "day") < 7) {
				label = msgDay.format("dddd");
			} else {
				label = msgDay.format("MMM D, YYYY");
			}

			const lastGroup = groups[groups.length - 1];
			if (lastGroup && lastGroup.dateKey === dateKey) {
				lastGroup.messages.push(msg);
			} else {
				groups.push({ dateKey, label, messages: [msg] });
			}
		}

		return groups;
	}, [currentChatLog]);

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
					{groupedMessages.map((group) => (
						<div key={group.dateKey} className="flex flex-col">
							<div className="sticky top-0 z-10 my-3 flex justify-center">
								<span className="rounded-full bg-background-100 px-3 py-1 text-xs font-medium text-foreground-100 shadow-xs">
									{group.label}
								</span>
							</div>
							{group.messages.map((chat) => (
								<Chat key={chat.id} chat={chat} />
							))}
						</div>
					))}
					{isLocked && (
						<div className="py-6 text-center text-sm font-medium text-foreground leading-relaxed">
							<p>One message sent.</p>
							<p>{pendingConsentMessage}</p>
						</div>
					)}
					<div ref={messagesEndRef} />
				</div>
			</div>

			<ChatInput
				activeChat={activeChat}
				isMessagesLoading={isMessagesLoading}
				chatMessages={chatMessages}
			/>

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
						isLoading={isActionLoading}
						description={
							activeActionModal === "delete"
								? `Are you sure you want to end your conversation with ${otherUserName}?`
								: activeActionModal === "block"
									? `Are you sure you want to block ${otherUserName}? They will not appear in your ${DISCOVERY_SESSION_NAME} again.`
									: ""
						}
						action={async () => {
							const data = {
								chat_id: activeChat.chat_id,
							};
							try {
								if (activeActionModal === "delete") {
									await deleteChat(data);
									navigate("/chat");
								} else if (activeActionModal === "block") {
									await blockUser(data);
									navigate("/chat");
								}
								setActiveActionModal(null);
							} catch (error) {
								void error;
							}
						}}
						actionText={
							activeActionModal === "delete" ? "End conversation" : "Block"
						}
						cancelText="Cancel"
						closeModal={() => {
							if (!isActionLoading) setActiveActionModal(null);
						}}
					/>
				)}
			</Modal>
		</div>
	);
}

export default ConversationView;
