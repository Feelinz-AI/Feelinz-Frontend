import { PopoverComponent } from "@/components/ui/components/PopoverComponent";
import { useEffect, useMemo } from "react";
import { parseAsStringLiteral, useQueryState } from "nuqs";
import { cn, showToast } from "@/lib/utils";
import { useNavigate } from "react-router-dom";
import { Modal } from "@/components/ui/components/Modal";
import {
	useBlockUser,
	useDeleteChat,
	useReportUser,
} from "@/server/actions/chat/useChat";
import { setSelectedChat } from "@/redux/features/chatSlice";
import { useAppDispatch } from "@/types";
import { calculateTimeLeft } from "@/lib";
import { ArrowBack, LockIcon, UnLockIcon } from "@/constants/icons";

import InfoModal from "../_components/info-modal";
import usePopoverActions from "@/hooks/usePopoverActions";
import AvatarWrapper from "@/components/ui/components/AvatarWrapper";
import images from "@/constants/images";
import FormWrapper from "@/components/forms/FormWrapper";
import CustomSubmit from "@/components/reuseables/CustomSubmit";
import CustomFormField, {
	FormFieldType,
} from "@/components/forms/CustomFormField";
import CustomIcon from "@/components/reuseables/CustomIcon";
import { useFormik } from "formik";
import * as yup from "yup";
import { DISCOVERY_SESSION_NAME } from "@/constants/data";

const MODAL_STATES = ["block", "report", "delete", "unblock"] as const;

const ChatHeader = ({
	activeChatIndex,
	setActiveChatIndex,
	chats,
}: {
	activeChatIndex: number;
	setActiveChatIndex: (index: number) => void;
	chats: UserChats[];
}) => {
	const navigate = useNavigate();
	const dispatch = useAppDispatch();
	const [modalParam, setModalParam] = useQueryState(
		"action",
		parseAsStringLiteral(MODAL_STATES).withOptions({ shallow: true }),
	);

	const { mutateAsync: deleteChat, isPending: isDeleting } = useDeleteChat();
	const { mutateAsync: blockUser, isPending: isBlocking } = useBlockUser();

	const activeChat = useMemo(
		() => chats[activeChatIndex],
		[activeChatIndex, chats],
	);
	const isLoading = isBlocking || isDeleting;

	// const { data: userProfile } = useGetThirdUserProfile(
	// 	activeChat?.other_user.id
	// );

	useEffect(() => {
		if (activeChat) {
			dispatch(setSelectedChat(activeChat));
		}
	}, [activeChat, dispatch]);

	const popoverList = useMemo(() => {
		return ["View Profile", "Block", "Report", "Delete"];
	}, []);

	const onClickHandlers: { [index: number]: () => void } = {
		0: () => {
			if (activeChat) {
				if (activeChat.status === "pending")
					showToast(
						"info",
						`${activeChat?.other_user?.first_name} is yet to provide consent`,
					);
				else
					navigate(
						`/profile/${activeChat?.other_user.id}/${activeChat.chat_id}`,
					);
			} else {
				showToast("info", "No Active Chat");
			}
		},

		1: () => setModalParam("block"),
		2: () => setModalParam("report"),
		3: () => setModalParam("delete"),
	};

	const { handleItemClick } = usePopoverActions({
		list: popoverList,
		onClickHandlers,
	});

	const user_info = useMemo(() => {
		const other_user = activeChat?.other_user;
		const occupation =
			activeChat?.other_user?.occupation || "Unknown Occupation";
		const first_name = `${other_user?.first_name}`.trim();
		const info = [first_name, occupation].filter(Boolean).join(", ") || "N/A";

		return {
			info,
			avatar: other_user?.avatar || images.default_avatar,
			first_name,
		};
	}, [activeChat?.other_user]);

	return (
		<>
			<div className="chat-header">
				<div className="w-full bg-chat-background flex items-center">
					<button
						type="button"
						onClick={() => navigate("/chat")}
						className="px-3.5 py-3 text-foreground-100 hover:text-foreground flex items-center gap-1.5 text-xs sm:text-sm font-medium border-r border-input-100 transition flex-shrink-0"
						title="Back to conversation slots"
					>
						<CustomIcon icon={ArrowBack} className="size-4" />
						<span className="hidden sm:inline">All Chats</span>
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
										"py-2 md:py-3 flex-1 h-full flex-shrink-0 min-w-[130px] xl:min-w-[150px] w-full max-w-max border-l first:border-l-0 border-input-100 last:border-none first:px-3 px-3.5 row-flex-start gap-2.5 cursor-pointer user-select-none transition",
										isActive && "bg-background border-b border-b-border",
									)}
								>
									<AvatarWrapper
										src={chat.other_user.avatar || images.default_avatar}
										containerClassName="size-9"
									/>

									<div className="flex-column">
										<p
											title={chat.other_user.name}
											className="sm:text-base line-clamp-1"
										>
											{chat.other_user.name}
										</p>
										<p className="text-xs text-grey line-clamp-2">
											{unit === "hours" && hours > 0
												? `${hours}hour${hours > 1 ? "s" : ""}${
														minutes > 0
															? ` ${minutes}minute${
																	minutes > 1 ? "s" : ""
																} left`
															: ""
													}`
												: unit === "minutes"
													? `${minutes} minute${minutes > 1 ? "s" : ""} left`
													: "Expired"}
										</p>
									</div>
								</li>
							);
						})}
					</ul>
				</div>

				{activeChat && (
					<>
						<div className="px-4 py-2.5">
							<p className="text-center text-base tracking-tight -ml-[2.5rem] md:-ml-[3em] font-medium">
								{user_info.info}
							</p>
						</div>

						<div className="px-3.5 py-2.5 border-t border-gray-50 grid gap-4 grid-cols-[1fr,_max-content]">
							<div
								onClick={() => {
									if (activeChat.status === "pending")
										showToast(
											"info",
											`${activeChat?.other_user?.first_name} is yet to provide consent`,
										);
									else
										navigate(
											`/profile/${activeChat?.other_user.id}/${activeChat.chat_id}`,
										);
								}}
								className={cn(
									"badge mx-auto",
									activeChat.status === "pending"
										? "pointer-events-none opacity-50"
										: "",
								)}
							>
								<p className="font-medium mt-px">
									{activeChat?.other_user?.first_name
										? `${activeChat?.other_user?.first_name}'s Full Profile`
										: "Unknown"}
								</p>
								<CustomIcon
									icon={
										activeChat?.status === "pending" ? LockIcon : UnLockIcon
									}
									iconSize="sm"
								/>
							</div>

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
						</div>
					</>
				)}
			</div>

			<Modal openModal={Boolean(modalParam)}>
				{modalParam === "report" ? (
					<ReportForm
						activeChat={activeChat}
						closeModal={() => setModalParam(null)}
					/>
				) : (
					<InfoModal
						description={
							modalParam === "delete"
								? `Are you sure you want to delete your chat with ${user_info.first_name}?`
								: modalParam === "block"
									? `Are you sure you want to block ${user_info.first_name}? They will not appear in your ${DISCOVERY_SESSION_NAME} again.`
									: ``
						}
						action={async () => {
							const data = {
								chat_id: activeChat.chat_id,
							};
							if (modalParam === "delete") {
								await deleteChat(data);
							} else if (modalParam === "block") {
								await blockUser(data);
							}
							setModalParam(null);
						}}
						actionText={modalParam === "delete" ? "Delete" : "Block"}
						cancelText="Cancel"
						closeModal={() => setModalParam(null)}
						isLoading={isLoading}
					/>
				)}
			</Modal>
		</>
	);
};

export default ChatHeader;

export const ReportForm = ({
	activeChat,
	closeModal,
}: {
	activeChat: UserChats;
	closeModal: () => void;
}) => {
	const { mutateAsync: reportUser, isPending: isReporting } = useReportUser();

	const onSubmit = async (values: { reason: string }) => {
		try {
			await reportUser({ chat_id: activeChat.chat_id, reason: values.reason });

			closeModal();
		} catch (error) {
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
				Report {activeChat?.other_user?.first_name}
			</h3>
			<p className="pr-2 text-foreground-100 leading-5 text-sm">
				Reporting this user will prevent them from appearing in your Terrific
				Three.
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
