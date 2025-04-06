import AvatarWrapper from "@/components/ui/components/AvatarWrapper";
import { PopoverComponent } from "@/components/ui/components/PopoverComponent";
import { useCallback, useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { ChatSkeletonLoader } from "@/components/fallback/SkeletonLoader";
import ChatBody from "./chat-body";
import ChatInput from "./chat-input";
import images from "@/constants/images";
import { Modal } from "@/components/ui/components/Modal";
import InfoModal from "../_components/info-modal";

const popoverList = ["View Profile", "Block", "Report", "Delete"];

function ChatPage() {
	const isFetchingChatMsgs = false;
	const [activeChatIndex, setActiveChatIndex] = useState(0);

	const adjustBodyHeight = useCallback(() => {
		const header = document.querySelector(".chat-header") as HTMLElement;
		const footer = document.querySelector(".chat-footer") as HTMLElement;
		const body = document.querySelector(".chat-body") as HTMLElement; // Body section

		if (header && footer && body) {
			const headerHeight = header.offsetHeight;
			const footerHeight = footer.offsetHeight;
			const availableHeight =
				window.innerHeight - (headerHeight + footerHeight);

			body.style.height = `${availableHeight}px`;
		}
	}, []);

	useEffect(() => {
		// Adjust on page load and when resizing
		window.addEventListener("load", adjustBodyHeight);
		window.addEventListener("resize", adjustBodyHeight);

		return () => {
			window.removeEventListener("load", adjustBodyHeight);
			window.removeEventListener("resize", adjustBodyHeight);
		};
	}, []);

	const chats: any = [];

	return (
		<div className={cn("size-full bg-background overflow-hidden flex-column")}>
			{isFetchingChatMsgs ? (
				<>
					<ChatSkeletonLoader />
				</>
			) : (
				<>
					<ChatHeader
						activeChatIndex={activeChatIndex}
						setActiveChatIndex={(index: number) => setActiveChatIndex(index)}
					/>
					<ChatBody chats={chats} />
					<ChatInput />
				</>
			)}
		</div>
	);
}

export default ChatPage;

const ChatHeader = ({
	activeChatIndex,
	setActiveChatIndex,
}: {
	activeChatIndex: number;
	setActiveChatIndex: (index: number) => void;
}) => {
	const [openModal, setOpenModal] = useState<
		false | "block" | "report" | "delete"
	>(false);

	return (
		<>
			<div className="chat-header">
				<div className="w-full bg-chat-background">
					<ul className="row-flex-start w-full overflow-x-auto overflow-y-clip remove-scrollbar">
						{Array.from({ length: 3 }).map((_, idx) => {
							const isActive = activeChatIndex === idx;

							return (
								<li
									key={idx}
									onClick={() => setActiveChatIndex(idx)}
									className={cn(
										"py-2 md:py-3 flex-1 flex-shrink-0 min-w-[130px] xl:min-w-[150px] w-full border-r border-input-100 last:border-none first:px-2.5 px-3 row-flex-start gap-2.5 cursor-pointer user-select-none transition",
										isActive && "bg-background border-b border-b-border"
									)}
								>
									<AvatarWrapper
										// @ts-ignore
										src={images[`media_${idx + 1}`]}
										containerClassName="size-9"
									/>

									<div className="flex-column">
										<p className="sm:text-base">Blessing</p>
										<p className="text-xs text-grey">17 hrs left</p>
									</div>
								</li>
							);
						})}
					</ul>
				</div>

				<div className="px-4 py-2.5 sm:py-3 grid gap-4 grid-cols-[max-content,_1fr]">
					<PopoverComponent
						list={popoverList}
						renderItem={(item) => <li className="popover-item">{item}</li>}
					/>

					<p className="text-center text-base font-light tracking-tight">
						Blessing, Software Engineer, Ogba, Nigeria
					</p>
				</div>
			</div>

			<Modal openModal={Boolean(openModal)}>
				<InfoModal
					description="Are you sure you want to remove this post from your list of bookmarks?"
					action={() => null}
					actionText="Yes"
					cancelText="Cancel"
					closeModal={() => setOpenModal(false)}
				/>
			</Modal>
		</>
	);
};
