import { PopoverComponent } from "@/components/ui/components/PopoverComponent";
import { useEffect, useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import { useNavigate } from "react-router-dom";
import { Modal } from "@/components/ui/components/Modal";
import {
	useBlockUser,
	useDeleteChat,
	useReportUser,
} from "@/server/actions/chat/useChat";
import { setSelectedChat } from "@/redux/features/chatSlice";
import { useAppDispatch } from "@/types";
import { useFormik } from "formik";
import * as yup from "yup";

import InfoModal from "../_components/info-modal";
import usePopoverActions from "@/hooks/usePopoverActions";
import AvatarWrapper from "@/components/ui/components/AvatarWrapper";
import images from "@/constants/images";
import FormWrapper from "@/components/forms/FormWrapper";
import CustomSubmit from "@/components/reuseables/CustomSubmit";
import CustomFormField, {
	FormFieldType,
} from "@/components/forms/CustomFormField";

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

	const popoverList = useMemo(() => {
		return [
			"View Profile",
			activeChat.is_blocked ? "Unblock" : "Block",
			"Report",
			"Delete",
		];
	}, []);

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
										src={chat.user.avatar || images.default_avatar}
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
				{openModal === "report" ? (
					<ReportForm
						activeChat={activeChat}
						closeModal={() => setOpenModal(false)}
					/>
				) : (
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
							};
							if (openModal === "delete") {
								deleteChat(data);
							} else if (openModal === "block") {
								blockUser(data);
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
				)}
			</Modal>
		</>
	);
};

export default ChatHeader;

const ReportForm = ({
	activeChat,
	closeModal,
}: {
	activeChat: ChatType;
	closeModal: () => void;
}) => {
	const { mutateAsync: reportUser, isPending: isReporting } = useReportUser();

	const onSubmit = async (values: any) => {
		try {
			await reportUser({ chat_id: activeChat.id, reason: values.reason });
		} catch (error: any) {
			console.error("Error", error);
		}
	};

	const { values, errors, touched, handleBlur, handleSubmit, handleChange } =
		useFormik({
			initialValues: {
				reason: "",
			},
			validationSchema: yup.object().shape({
				reason: yup.string().required("Reason is required"),
			}),
			onSubmit,
		});

	return (
		<div className="flex-column gap-1.5">
			<h3 className="text-base font-semibold">
				Report {activeChat?.user?.first_name || "User"}
			</h3>
			<p className="pr-2 text-foreground-100 leading-5 text-sm">
				Reporting this user will prevent them from appearing in your Fabulous
				Five.
			</p>

			<FormWrapper
				containerStyles="max-w-full"
				footerSection={
					<CustomSubmit
						actionText="Send"
						cancelText="Cancel"
						isLoading={isReporting}
						handleSubmit={handleSubmit}
						handleClose={closeModal}
					/>
				}
			>
				<CustomFormField
					fieldType={FormFieldType.TEXTAREA}
					name="reason"
					label="Reason"
					labelStyles="labelStyles"
					onBlur={handleBlur}
					errors={errors}
					touched={touched}
					onChange={handleChange}
					field={{
						value: values.reason,
						placeholder: "Write your reason here",
					}}
				/>
			</FormWrapper>
		</div>
	);
};
