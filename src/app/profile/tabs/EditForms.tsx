import CustomFormField, {
	FormFieldType,
} from "@/components/forms/CustomFormField";
import FormWrapper from "@/components/forms/FormWrapper";
import CustomButton from "@/components/reuseables/CustomButton";
import { useUpdateUserInfo } from "@/server/actions/profile/useProfile";
import { useFormik } from "formik";
import { religions, genders, location_preference } from "@/constants/data";
import { Label } from "@/components/ui/label";
import { DatePicker } from "@/components/ui/components/DatePicker";
import { InferType } from "yup";
import { EditBioSchema } from "@/schema/validation";
import dayjs from "dayjs";
import { getLocationValue } from "@/lib";

export const EditProfileModal = ({
	closeModal,
	profile,
}: {
	profile: UserType;
	closeModal: () => void;
}) => {
	const { mutateAsync: updateMutation, isPending } = useUpdateUserInfo();

	const initialLocation = getLocationValue(profile);

	const onSubmit = async (
		values: InferType<typeof EditBioSchema>,
		actions: { resetForm: () => void },
	) => {
		try {
			const data: Partial<UpdateAllUserProfileParams> = {
				first_name: values.first_name,
				gender: values.gender,
				dob: values.age,
				faith: values.faith,
				occupation: values.occupation,
				// location: values.location,
				// city: values.location,
				state: values.location,
			};
			const res = await updateMutation(data);

			if (res.status !== 200)
				throw new Error(res?.message || "Something went wrong");

			actions?.resetForm();
			closeModal();
		} catch {
			// Mutation error handled by hook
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
			first_name: profile?.first_name || "",
			gender: profile?.gender || "",
			age: profile?.dob
				? dayjs(profile?.dob, "YYYY-MM-DD").format("DD-MM-YYYY")
				: "",
			faith: profile?.faith || "",
			location: initialLocation,
			occupation: profile.occupation || "",
		},
		validationSchema: EditBioSchema,
		onSubmit,
		enableReinitialize: true,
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
					fieldType={FormFieldType.SKELETON}
					name="age"
					errors={errors}
					onBlur={handleBlur}
					touched={touched}
					renderSkeleton={() => (
						<div className="flex-column gap-0.5 w-full">
							<Label className="labelStyles">Age</Label>
							<DatePicker
								placeholder="Select date"
								value={
									values.age && dayjs(values.age, ["DD-MM-YYYY", "YYYY-MM-DD"]).isValid()
										? dayjs(values.age, ["DD-MM-YYYY", "YYYY-MM-DD"]).toDate()
										: null
								}
								onChange={(date: unknown) => {
									const formattedDate = dayjs(date as Date).format(
										"DD-MM-YYYY",
									);
									setFieldValue("age", formattedDate);
								}}
							/>
						</div>
					)}
				/>

				<CustomFormField
					fieldType={FormFieldType.INPUT}
					name="occupation"
					label="Occupation"
					onBlur={handleBlur}
					errors={errors}
					touched={touched}
					field={{
						value: values.occupation,
						placeholder: "",
					}}
					onChange={handleChange}
				/>

				<CustomFormField
					fieldType={FormFieldType.SELECT}
					name="location"
					label="Location/City"
					labelStyles="labelStyles"
					onBlur={handleBlur}
					errors={errors}
					touched={touched}
					field={{
						value: values.location,
						placeholder: "Select Location/City",
					}}
					selectList={location_preference}
					onChange={(value: string) => {
						setFieldValue("location", value);
					}}
				/>

				<div className="row-flex-btwn gap-3">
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
						onChange={(value: string) => {
							setFieldValue("gender", value);
						}}
						selectList={genders}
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
							placeholder: "Select",
						}}
						onChange={(value: string) => {
							setFieldValue("faith", value);
						}}
						selectList={religions}
					/>
				</div>
			</FormWrapper>
		</div>
	);
};
