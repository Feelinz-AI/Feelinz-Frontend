import CustomFormField, {
	FormFieldType,
} from "@/components/forms/CustomFormField";
import FormWrapper from "@/components/forms/FormWrapper";
import { Modal } from "@/components/ui/components/Modal";
import { Label } from "@/components/ui/label";
import { useFormik } from "formik";
import { useState } from "react";
import Select from "react-select";
import { genders } from "@/constants";
import { SelectItem } from "@/components/ui/select";
import CustomSubmit from "../../components/reuseables/CustomSubmit";

function MoreActions() {
	const [openModal, setOpenModal] = useState<any>(false);

	return (
		<>
			<div>MoreActions</div>

			<>
				{openModal && (
					<Modal
						openModal={openModal}
						setOpenModal={() => setOpenModal(false)}
						modalStyles=""
					></Modal>
				)}
			</>
		</>
	);
}

export default MoreActions;

// @ts-ignore
const NeedSomeTimeModal = () => {
	return (
		<div className="flex-column gap-1">
			<h3 className="text-base">Need Some Time Away?.</h3>
			<p className="pr-2 text-foreground-100 text-sm">
				How long would you like to take a break?
			</p>

			{/* Options */}
			<div className="mt-6 px-1 flex-column gap-5">
				{["1 Week", "1 Month", "1 Quarter"]?.map(
					(option: any, index: number) => {
						return (
							<div
								key={index}
								className="row-flex-start gap-2 py-3 px-3 rounded-md bg-[#FBFBFB]"
							>
								<input
									type="radio"
									name={`option-${index}`}
									// checked={answers[currentQuestion?.id]?.id === index}
									onChange={() => null}
									className="aspect-square size-5 rounded-full border border-input-200 ring-offset-background focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
								/>

								<p className="font-light tracking-tight mt-px">{option}</p>
							</div>
						);
					}
				)}
			</div>

			<CustomSubmit
				actionText="Submit"
				cancelText="Cancel"
				handleSubmit={() => null}
				handleClose={() => null}
			/>
		</div>
	);
};

const countries = [{ label: "University Degree", value: "uni" }];
const states = [{ label: "Middle Class", value: "middle" }];
const religions = [{ label: "Christianity", value: "Islam" }];
// @ts-ignore
const PartnerPreferences = ({ closeModal }: { closeModal: () => void }) => {
	// @ts-ignore
	const onSubmit = async (values: any) => {
		try {
		} catch (error: any) {}
	};

	const { values, errors, touched, handleBlur, handleSubmit, setFieldValue } =
		useFormik({
			initialValues: {
				age_range: "",
				country: "",
				state: "",
				city: "",
				height: "",
				zodiac_sign: "",
				sign: "",
				education_level: "",
				religion: "",
			},
			validationSchema: "",
			onSubmit,
		});

	return (
		<div className="flex-column gap-2">
			<p className="font-medium text-base">Social</p>

			<FormWrapper
				containerStyles="max-w-full px-1"
				footerSection={
					<CustomSubmit
						actionText="Save Preferences"
						handleSubmit={() => null}
						handleClose={closeModal}
					/>
				}
				onSubmit={handleSubmit}
			>
				<CustomFormField
					fieldType={FormFieldType.SKELETON}
					name="age_range"
					errors={errors}
					onBlur={handleBlur}
					touched={touched}
					renderSkeleton={() => (
						<>
							<Label className="ml-px tracking-tight pb-1">Age range</Label>

							<div className="mt-5 mb-4 grid place-items-center"></div>
						</>
					)}
				/>

				<CustomFormField
					fieldType={FormFieldType.SKELETON}
					name="country"
					errors={errors}
					onBlur={handleBlur}
					touched={touched}
					renderSkeleton={() => (
						<>
							<Select
								name="country"
								isSearchable
								className="basic-multi-select"
								styles={{
									control: (baseStyles) => ({
										...baseStyles,
									}),
								}}
								placeholder={"Select Country"}
								onChange={(item: any) => {
									setFieldValue("country", item?.value);
								}}
								options={countries}
							/>
						</>
					)}
				/>

				<CustomFormField
					fieldType={FormFieldType.SKELETON}
					name="state"
					errors={errors}
					onBlur={handleBlur}
					touched={touched}
					renderSkeleton={() => (
						<>
							<Select
								name="state"
								isSearchable
								className="basic-multi-select"
								styles={{
									control: (baseStyles) => ({
										...baseStyles,
									}),
								}}
								placeholder={"Select State/Region"}
								onChange={(item: any) => {
									setFieldValue("state", item?.value);
								}}
								options={states}
							/>
						</>
					)}
				/>

				<CustomFormField
					fieldType={FormFieldType.SELECT}
					name="religion"
					label="Religion"
					onBlur={handleBlur}
					errors={errors}
					touched={touched}
					field={{
						value: values.religion,
						placeholder: "",
					}}
					selectList={religions}
					onChange={(value: any) => {
						setFieldValue("religion", value);
					}}
				/>
			</FormWrapper>
		</div>
	);
};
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
			validationSchema: "",
			onSubmit,
		});

	return (
		<div className="flex-column gap-1">
			<h3 className="text-base">Need Assistance.</h3>
			<p className="pr-2 text-foreground-100 text-sm">
				Let us know how we can help you. Our support team will get back to you
				as soon as possible.
			</p>

			<FormWrapper
				containerStyles="max-w-full px-1"
				footerSection={
					<CustomSubmit
						actionText="Send"
						handleSubmit={() => null}
						handleClose={closeModal}
					/>
				}
				onSubmit={handleSubmit}
			>
				<CustomFormField
					fieldType={FormFieldType.TEXTAREA}
					name="message"
					label="Message"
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
			<h3 className="text-base">Share the Love!</h3>
			<p className="pr-2 text-foreground-100 text-sm">
				Invite your friends to join the fun and start their journey to
				meaningful connections. They’ll thank you later!
			</p>

			<FormWrapper
				containerStyles="max-w-full px-1"
				footerSection={
					<CustomSubmit
						actionText="Submit"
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
