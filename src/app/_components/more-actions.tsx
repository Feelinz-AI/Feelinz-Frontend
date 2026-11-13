import CustomFormField, {
	FormFieldType,
} from "@/components/forms/CustomFormField";
import FormWrapper from "@/components/forms/FormWrapper";
import { Modal } from "@/components/ui/components/Modal";
import { useFormik } from "formik";
import { ReactNode, useState } from "react";
import { genders, morePopoverList } from "@/constants/data";
import { SelectItem } from "@/components/ui/select";
import { useTheme } from "@/context/ThemeContext";
import { useAuth } from "@/context/AuthContext";
import { Close, Ellipsis, MenuIcon } from "@/constants/icons";
import { cn } from "@/lib/utils";
import { PopoverComponent } from "@/components/ui/components/PopoverComponent";
import { useNavigate } from "react-router-dom";
import * as yup from "yup";

import useHandleClickOutside from "@/hooks/useHandleClickOutside";
import CustomSubmit from "@/components/reuseables/CustomSubmit";
import CustomIcon from "@/components/reuseables/CustomIcon";
import usePopoverActions from "@/hooks/usePopoverActions";
import InfoModal from "./info-modal";

function MoreActions({
	triggerComp,
	isActive,
}: {
	triggerComp?: ReactNode;
	isActive?: boolean;
}) {
	const navigate = useNavigate();
	const [openModal, setOpenModal] = useState<
		"help" | "invite" | "confirm" | false
	>(false);

	const [openPopover, setOpenPopover] = useState(false);
	// @ts-ignore
	const { toggleTheme } = useTheme();
	const { contentRef, triggerRef } = useHandleClickOutside({
		open: openPopover,
		setOpen: setOpenPopover,
	});

	const onClickHandlers: { [index: number]: () => any } = {
		0: () => navigate("/bookmarks"),
		// 0: () => setOpenModal("help"),
		// 2: () => setOpenModal("invite"),
		// 1: () => null,
		// 1: () => navigate("/settings"),
		// 2: () => navigate("/subscription"),
	};

	const { handleItemClick } = usePopoverActions({
		list: morePopoverList,
		onClickHandlers,
	});

	return (
		<>
			<PopoverComponent
				ref={triggerRef}
				contentRef={contentRef}
				trigger={
					triggerComp ? (
						triggerComp
					) : (
						<div
							id={"more-dropdown"}
							title="More"
							className={cn(
								"row-flex-start group gap-3 transition-all group text-grey cursor-pointer",
								openPopover && "text-foreground",
							)}
							onClick={() => setOpenPopover(!openPopover)}
						>
							<MenuIcon
								className={cn(
									"size-6",
									openPopover ? "stroke-variant" : "stroke-grey",
								)}
							/>

							<p className="">More</p>
						</div>
					)
				}
				list={morePopoverList}
				containerStyles="side-bar"
				renderItem={(item, index) => {
					const { label, icon: Icon } = item;

					return (
						<li
							className="popover-item row-flex-start gap-3.5"
							onClick={() => handleItemClick(index, item?.showLoader)}
						>
							{Icon && (
								<Icon
									className={cn(
										"size-5 stroke-grey",
										isActive && "text-foreground stroke-variant",
									)}
								/>
							)}

							<p className="">{label}</p>
						</li>
					);
				}}
			/>

			<>
				{openModal && (
					<Modal
						openModal={openModal === "help"}
						setOpenModal={() => setOpenModal(false)}
					>
						<Help closeModal={() => setOpenModal(false)} />
					</Modal>
				)}

				{openModal && (
					<Modal
						openModal={openModal === "invite"}
						setOpenModal={() => setOpenModal(false)}
					>
						<InviteAFriend closeModal={() => setOpenModal(false)} />
					</Modal>
				)}

				{openModal && (
					<Modal openModal={openModal === "confirm"}>
						<InfoModal
							description="Are you sure you want to take a 1-Month break? During this time, your profile will be hidden, and you won't appear in searches or matches."
							action={() => null}
							actionText="Take a break"
							cancelText="Discard"
							closeModal={() => setOpenModal(false)}
						/>
					</Modal>
				)}
			</>
		</>
	);
}

export default MoreActions;

export function MoreOptions() {
	const navigate = useNavigate();
	const { handleLogout, isLoadingAuth } = useAuth();
	const [openModal, setOpenModal] = useState<
		"options" | "help" | "logout" | false
	>(false);

	const options = [
		{
			label: "Support",
			onClick: () => setOpenModal("help"),
		},
		{
			label: "Settings",
			onClick: () => {
				setOpenModal(false);
				navigate("/settings");
			},
		},
		{
			label: "Sign Out",
			onClick: () => setOpenModal("logout"),
		},
	];

	return (
		<>
			<button
				type="button"
				onClick={() => setOpenModal("options")}
				aria-label="More options"
				className="row-flex cursor-pointer active:scale-95"
			>
				<CustomIcon
					icon={Ellipsis}
					className="size-5 rotate-90 text-foreground [&_path]:fill-foreground"
				/>
			</button>

			{openModal === "options" && (
				<Modal
					openModal={openModal === "options"}
					setOpenModal={() => setOpenModal(false)}
					modalStyles="max-w-xs sm:max-w-sm sm:min-w-[340px] rounded-2xl p-6"
				>
					<div className="flex-column">
						<div className="row-flex-btwn">
							<h3 className="text-lg sm:text-xl font-bold text-foreground tracking-normal">
								More options
							</h3>

							<button
								type="button"
								onClick={() => setOpenModal(false)}
								aria-label="Close"
								className="icon-div group active:scale-95"
							>
								<Close
									size={20}
									className="cursor-pointer text-foreground transition-colors group-hover:text-foreground-100"
								/>
							</button>
						</div>

						<div className="mt-7 mb-2 flex-column items-center gap-5">
							{options.map((option) => (
								<button
									key={option.label}
									type="button"
									onClick={option.onClick}
									className="text-sm sm:text-base font-semibold text-foreground underline underline-offset-4 transition hover:opacity-75"
								>
									{option.label}
								</button>
							))}
						</div>
					</div>
				</Modal>
			)}

			{openModal === "help" && (
				<Modal
					openModal={openModal === "help"}
					setOpenModal={() => setOpenModal(false)}
				>
					<Help closeModal={() => setOpenModal(false)} />
				</Modal>
			)}

			{openModal === "logout" && (
				<Modal
					openModal={openModal === "logout"}
					setOpenModal={() => setOpenModal(false)}
				>
					<InfoModal
						description="Are you sure you want to logout?"
						action={async () => {
							await handleLogout();
							setOpenModal(false);
						}}
						actionText="Log Out"
						cancelText="Cancel"
						closeModal={() => setOpenModal(false)}
						isLoading={isLoadingAuth}
					/>
				</Modal>
			)}
		</>
	);
}

// @ts-ignore
const Help = ({ closeModal }: { closeModal: () => void }) => {
	// @ts-ignore
	const onSubmit = async (values: any) => {
		try {
		} catch (error: any) {}
	};

	const { values, errors, touched, handleBlur, handleSubmit, handleChange } =
		useFormik({
			initialValues: {
				message: "",
			},
			validationSchema: yup.object().shape({
				message: yup.string().required("Message is required"),
			}),
			onSubmit,
		});

	return (
		<div className="flex-column gap-1.5">
			<h3 className="text-base font-semibold">Need Assistance</h3>
			<p className="pr-2 text-foreground-100 leading-5 text-sm">
				Let us know how we can help you. Our support team will get back to you
				as soon as possible.
			</p>

			<FormWrapper
				containerStyles="max-w-full"
				footerSection={
					<CustomSubmit
						actionText="Send"
						cancelText="Cancel"
						handleSubmit={handleSubmit}
						handleClose={closeModal}
					/>
				}
			>
				<CustomFormField
					fieldType={FormFieldType.TEXTAREA}
					name="message"
					label="Message"
					labelStyles="labelStyles"
					onBlur={handleBlur}
					errors={errors}
					touched={touched}
					onChange={handleChange}
					field={{
						value: values.message,
						placeholder: "Write your message here",
					}}
				/>
			</FormWrapper>
		</div>
	);
};

// @ts-ignore
const InviteAFriend = ({ closeModal }: { closeModal: () => void }) => {
	// @ts-ignore
	const onSubmit = async (values: any) => {
		try {
		} catch (error: any) {}
	};

	const {
		values,
		errors,
		touched,
		handleBlur,
		handleSubmit,
		setFieldValue,
		handleChange,
	} = useFormik({
		initialValues: {
			friend_name: "",
			gender: "",
			friend_email: "",
		},
		validationSchema: "",
		onSubmit,
	});

	return (
		<div className="flex-column gap-2">
			<h3 className="text-base font-semibold">Share the Love!</h3>
			<p className="pr-2 text-foreground-100 text-sm">
				Invite your friends to join the fun and start their journey to
				meaningful connections. They’ll thank you later!
			</p>

			<FormWrapper
				containerStyles="max-w-full px-0.5"
				footerSection={
					<CustomSubmit
						actionText="Submit"
						cancelText="Cancel"
						handleSubmit={() => null}
						handleClose={closeModal}
					/>
				}
				onSubmit={handleSubmit}
			>
				<CustomFormField
					fieldType={FormFieldType.INPUT}
					name="friend_name"
					label="Friend's Name"
					field={{
						value: values.friend_name,
					}}
					onChange={handleChange}
					onBlur={handleBlur}
					errors={errors}
					touched={touched}
				/>

				<CustomFormField
					fieldType={FormFieldType.SKELETON}
					name="gender"
					errors={errors}
					onBlur={handleBlur}
					touched={touched}
					renderSkeleton={() => (
						<>
							<CustomFormField
								fieldType={FormFieldType.SELECT}
								name="gender"
								label="Gender"
								onBlur={handleBlur}
								errors={errors}
								touched={touched}
								field={{
									value: values.gender,
									placeholder: "",
								}}
								onChange={(value: any) => {
									setFieldValue("gender", value);
								}}
								selectList={genders}
							>
								{genders?.map((item: any, index: number) => (
									<SelectItem key={index} value={item?.value} className="">
										{item?.label}
									</SelectItem>
								))}
							</CustomFormField>
						</>
					)}
				/>

				<CustomFormField
					fieldType={FormFieldType.INPUT}
					name="friend_email"
					label="Friend's email address"
					field={{
						value: values.friend_email,
					}}
					onChange={handleChange}
					onBlur={handleBlur}
					errors={errors}
					touched={touched}
				/>
			</FormWrapper>
		</div>
	);
};
