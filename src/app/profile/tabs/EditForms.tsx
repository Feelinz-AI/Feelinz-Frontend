import CustomFormField, {
	FormFieldType,
} from "@/components/forms/CustomFormField";
import FormWrapper from "@/components/forms/FormWrapper";
import CustomButton from "@/components/reuseables/CustomButton";
import { useUpdateUserInfo } from "@/server/actions/profile/useProfile";
import { useFormik } from "formik";

import { DatePicker } from "@/components/ui/components/Calendar";
import { faith, genders, heights, sizes } from "@/constants";
import dayjs from "dayjs";

export const EditProfileModal = ({
	closeModal,
	profile,
}: {
	profile: UserProfileType;
	closeModal: () => void;
}) => {
	const { mutateAsync: updateMutation, isPending } = useUpdateUserInfo();
	const onSubmit = async (values: any, actions: any) => {
		try {
			const data = {
				first_name: values.first_name,
				gender: values.gender,
				age: values.age,
				height: values.height,
				size: values.size,
				faith: values.faith,
			};
			const res = await updateMutation(data);

			console.log("RES", res);
			if (res.status !== 200)
				throw new Error(res?.message || "Something went wrong");

			actions?.resetForm();
			closeModal();
		} catch (error: any) {
			const message = error?.message || "Error updating profile";
			console.log("Error", message);
		}
	};

	const {
		values,
		errors,
		touched,
		handleChange,
		handleBlur,
		handleSubmit,
		setFieldValue,
	} = useFormik({
		initialValues: {
			first_name: profile.first_name || "",
			gender: profile.gender || "",
			age: profile.dob || "",
			height: profile.height || "average",
			size: profile.size || "",
			faith: profile.faith || "",
		},
		validationSchema: "",
		onSubmit,
	});

	return (
		<div className="flex-column gap-2">
			<p className="font-medium text-base">Edit Profile</p>

			<FormWrapper
				btnStyles=""
				containerStyles="max-w-full px-1"
				footerSection={
					<div className="flex-column min-[500px]:grid grid-cols-[1fr_1fr] gap-x-4 gap-y-2 mt-10">
						<CustomButton
							title="Update"
							type="submit"
							isLoading={isPending}
							className="flex-1 max-[500px]:order-1 w-full"
						/>
						<CustomButton
							title="Cancel"
							type="button"
							variant="outline"
							onClick={closeModal}
							className="flex-1 max-[500px]:order-2 w-full"
						/>
					</div>
				}
				onSubmit={handleSubmit}
			>
				<CustomFormField
					fieldType={FormFieldType.INPUT}
					name="first_name"
					label="First name"
					onBlur={handleBlur}
					errors={errors}
					touched={touched}
					onChange={handleChange}
					field={{
						value: values.first_name,
					}}
				/>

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
				/>

				<CustomFormField
					fieldType={FormFieldType.SKELETON}
					name="age"
					label="Age"
					errors={errors}
					onBlur={handleBlur}
					touched={touched}
					renderSkeleton={() => (
						<DatePicker
							onChange={(date: Date) => {
								const formattedDate = dayjs(date).format("DD-MM-YYYY");
								setFieldValue("age", formattedDate);
							}}
						/>
					)}
				/>

				<CustomFormField
					fieldType={FormFieldType.SELECT}
					name="height"
					label="Height"
					onBlur={handleBlur}
					errors={errors}
					touched={touched}
					field={{
						value: values.height,
						placeholder: "",
					}}
					onChange={(value: any) => {
						setFieldValue("height", value);
					}}
					selectList={heights}
				/>

				<div className="row-flex-btwn gap-3">
					<CustomFormField
						fieldType={FormFieldType.SELECT}
						name="size"
						label="Size"
						onBlur={handleBlur}
						errors={errors}
						touched={touched}
						field={{
							value: values.size,
							placeholder: "",
						}}
						onChange={(value: any) => {
							setFieldValue("size", value);
						}}
						selectList={sizes}
					/>

					<CustomFormField
						fieldType={FormFieldType.SELECT}
						name="faith"
						label="Faith"
						onBlur={handleBlur}
						errors={errors}
						touched={touched}
						field={{
							value: values.faith,
							placeholder: "",
						}}
						onChange={(value: any) => {
							setFieldValue("faith", value);
						}}
						selectList={faith}
					/>
				</div>
			</FormWrapper>
		</div>
	);
};

export const EditPersonalModal = ({
	closeModal,
	profile,
}: {
	profile: UserProfileType;
	closeModal: () => void;
}) => {
	const { mutateAsync: updateMutation, isPending } = useUpdateUserInfo();
	const onSubmit = async (values: any, actions: any) => {
		try {
			const data = {
				country: values.country,
				state: values.state,
				city: values.city,
				occupation: values.occupation,
				education: values.education,
			};
			const res = await updateMutation(data);

			console.log("RES", res);
			if (res.status !== 200)
				throw new Error(res?.message || "Something went wrong");

			actions?.resetForm();
			closeModal();
		} catch (error: any) {
			const message = error?.message || "Error updating profile";
			console.log("Error", message);
		}
	};

	const { values, errors, touched, handleBlur, handleSubmit, setFieldValue } =
		useFormik({
			initialValues: {
				country: profile.country || "",
				state: profile.state || "",
				city: profile.city || "",
				occupation: profile.occupation || "",
				education: profile.education || "",
			},
			validationSchema: "",
			onSubmit,
		});

	return (
		<div className="flex-column gap-2">
			<p className="font-medium text-base">Edit Personal</p>

			<FormWrapper
				btnStyles=""
				containerStyles="max-w-full px-1"
				footerSection={
					<div className="flex-column min-[500px]:grid grid-cols-[1fr_1fr] gap-x-4 gap-y-2 mt-10">
						<CustomButton
							title="Update"
							type="submit"
							isLoading={isPending}
							className="flex-1 max-[500px]:order-1 w-full"
						/>
						<CustomButton
							title="Cancel"
							type="button"
							variant="outline"
							onClick={closeModal}
							className="flex-1 max-[500px]:order-2 w-full"
						/>
					</div>
				}
				onSubmit={handleSubmit}
			>
				<CustomFormField
					fieldType={FormFieldType.SELECT}
					name="country"
					label="Country of residence"
					onBlur={handleBlur}
					errors={errors}
					touched={touched}
					field={{
						value: values.country,
					}}
					onChange={(value: any) => {
						setFieldValue("country", value);
					}}
					selectList={[]}
				/>

				<CustomFormField
					fieldType={FormFieldType.SELECT}
					name="state"
					label="State/Province of residence"
					onBlur={handleBlur}
					errors={errors}
					touched={touched}
					field={{
						value: values.state,
					}}
					onChange={(value: any) => {
						setFieldValue("state", value);
					}}
					selectList={[]}
				/>

				<CustomFormField
					fieldType={FormFieldType.SKELETON}
					name="city"
					label="City"
					errors={errors}
					onBlur={handleBlur}
					touched={touched}
					renderSkeleton={() => <></>}
				/>

				<CustomFormField
					fieldType={FormFieldType.SELECT}
					name="occupation"
					label="Occupation"
					onBlur={handleBlur}
					errors={errors}
					touched={touched}
					field={{
						value: values.occupation,
						placeholder: "",
					}}
					onChange={(value: any) => {
						setFieldValue("occupation", value);
					}}
					selectList={[]}
				/>

				<CustomFormField
					fieldType={FormFieldType.SELECT}
					name="education"
					label="Highest level of education"
					onBlur={handleBlur}
					errors={errors}
					touched={touched}
					field={{
						value: values.education,
					}}
					onChange={(value: any) => {
						setFieldValue("education", value);
					}}
					selectList={[]}
				/>
			</FormWrapper>
		</div>
	);
};
