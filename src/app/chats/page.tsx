import { PopoverComponent } from "@/components/ui/components/PopoverComponent";
import { useCallback, useEffect, useState } from "react";
import { cn, showToast } from "@/lib/utils";
import { ChatSkeletonLoader } from "@/components/fallback/SkeletonLoader";
import { useNavigate, useParams } from "react-router-dom";
import { Modal } from "@/components/ui/components/Modal";
import {
	useBlockUser,
	useDeleteChat,
	useGetAllUserChats,
	useGetUserChatMessages,
} from "@/server/actions/chat/useChat";
import { setChatLog, setSelectedChat } from "@/redux/features/chatSlice";
import { useAppDispatch } from "@/types";
import { debounce } from "lodash";

import ChatBody from "./chat-body";
import ChatInput from "./chat-input";
import InfoModal from "../_components/info-modal";
import usePopoverActions from "@/hooks/usePopoverActions";
import FallbackLoader from "@/components/fallback/FallbackLoader";
import AvatarWrapper from "@/components/ui/components/AvatarWrapper";
import useEmptyState from "@/hooks/useEmptyState";

function ChatPage() {
	const { chat_id } = useParams();
	const dispatch = useAppDispatch();
	const [activeChatIndex, setActiveChatIndex] = useState<number | null>(null);

	const [isLoading, setIsLoading] = useState(true);
	const {
		data: chats = [],
		isLoading: isFetchingChats,
		isError,
		error,
	} = useGetAllUserChats();
	const { data: chatMessages = [], isLoading: isFetchingChatMsgs } =
		useGetUserChatMessages(chats[activeChatIndex as number]?.id || "");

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
				chats.find((chat: any) => chat.id === chat_id) &&
					setActiveChatIndex(
						chats.findIndex((chat: any) => chat.id === chat_id)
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
						chats={[]}
						setActiveChatIndex={(index: number) => setActiveChatIndex(index)}
					/>
					<ChatBody chats={chats} activeChatIndex={activeChatIndex as number} />
					<ChatInput />
				</>
			)}
		</div>
	);
}

export default ChatPage;

const popoverList = ["View Profile", "Block", "Report", "Delete"];

const ChatHeader = ({
	activeChatIndex,
	setActiveChatIndex,
	chats,
}: {
	activeChatIndex: number;
	setActiveChatIndex: (index: number) => void;
	chats: ChatType[];
}) => {
	const navigate = useNavigate();
	const dispatch = useAppDispatch();
	const [openModal, setOpenModal] = useState<
		false | "block" | "report" | "delete"
	>(false);
	const { mutateAsync: deleteChat, isPending: isDeleting } = useDeleteChat();
	const { mutateAsync: blockUser, isPending: isBlocking } = useBlockUser();

	const activeChat = chats[activeChatIndex];
	const isLoading = isBlocking || isDeleting;

	useEffect(() => {
		activeChat && dispatch(setSelectedChat(activeChat));
	}, [activeChat]);

	const onClickHandlers: { [index: number]: () => any } = {
		0: () => navigate(`/profile/${activeChat.user.id}`),
		1: () => setOpenModal("block"),
		2: () => setOpenModal("report"),
		3: () => setOpenModal("delete"),
	};

	const { handleItemClick } = usePopoverActions({
		list: popoverList,
		onClickHandlers,
	});

	return (
		<>
			<div className="chat-header">
				<div className="w-full bg-chat-background">
					<ul className="row-flex-start w-full overflow-x-auto overflow-y-clip remove-scrollbar">
						{/* {Array.from({ length: 3 }).map((_, idx) => { */}

						{chats.map((chat, idx) => {
							const isActive = activeChatIndex === idx;
							const timeLeft = Math.max(
								0,
								(new Date(chat.expiresAt).getTime() - Date.now()) /
									(1000 * 60 * 60)
							);

							return (
								<li
									key={chat.id}
									onClick={() => setActiveChatIndex(idx)}
									className={cn(
										"py-2 md:py-3 flex-1 flex-shrink-0 min-w-[130px] xl:min-w-[150px] w-full border-r border-input-100 last:border-none first:px-2.5 px-3 row-flex-start gap-2.5 cursor-pointer user-select-none transition",
										isActive && "bg-background border-b border-b-border"
									)}
								>
									<AvatarWrapper
										// src={images[`media_${idx + 1}`]}
										src={chat.user.avatar || "/placeholder.jpg"}
										containerClassName="size-9"
									/>

									<div className="flex-column">
										<p className="sm:text-base">{chat.user.first_name}</p>
										<p className="text-xs text-grey">
											{timeLeft > 0
												? `${Math.floor(timeLeft)} hrs left`
												: "Expired"}
										</p>
									</div>
								</li>
							);
						})}
					</ul>
				</div>

				{activeChat && (
					<div className="px-4 py-2.5 sm:py-3 grid gap-4 grid-cols-[max-content,_1fr]">
						<PopoverComponent
							list={popoverList}
							renderItem={(item, index) => (
								<li
									className="popover-item"
									onClick={() => handleItemClick(index)}
								>
									{item}
								</li>
							)}
						/>

						{/* <p className="text-center text-base font-light tracking-tight">
							Blessing, Software Engineer, Ogba, Nigeria
						</p> */}

						<p className="text-center text-base font-light tracking-tight">
							{activeChat?.user.first_name}, {activeChat?.user.occupation},{" "}
							{activeChat?.user.location}
						</p>
					</div>
				)}
			</div>

			<Modal openModal={Boolean(openModal)}>
				<InfoModal
					description={
						openModal === "delete"
							? `Are you sure you want to delete your chat with ${activeChat?.user.first_name}?`
							: openModal === "block"
							? `Are you sure you want to block ${activeChat?.user.first_name}? They will not appear in your Fabulous Five again.`
							: `Are you sure you want to report ${activeChat?.user.first_name}?`
					}
					action={() => {
						const data = {
							chat_id: activeChat.id,
							user_id: activeChat.user.id,
						};
						if (openModal === "delete") {
							deleteChat(data);
						} else if (openModal === "block") {
							blockUser(data);
						} else if (openModal === "report") {
							showToast("success", "Report submitted");
						}
						setOpenModal(false);
					}}
					actionText={
						openModal === "delete"
							? "Delete"
							: openModal === "block"
							? "Block"
							: "Report"
					}
					cancelText="Cancel"
					closeModal={() => setOpenModal(false)}
					isLoading={isLoading}
				/>
			</Modal>
		</>
	);
};
