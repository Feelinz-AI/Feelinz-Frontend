import CustomFormField, {
	FormFieldType,
} from "@/components/forms/CustomFormField";
import CustomButton from "@/components/reuseables/CustomButton";
import { DatePicker } from "@/components/ui/components/Calendar";
import { genders } from "@/constants/data";
import { UserProfileSchema } from "@/schema/validation";
import { useUpdateUserInfo } from "@/server/actions/profile/useProfile";
import { useFormik } from "formik";
import { useNavigate } from "react-router-dom";
import { InferType } from "yup";
import dayjs from "dayjs";

function UserInfo() {
	const navigate = useNavigate();
	const { mutateAsync, isPending } = useUpdateUserInfo();

	const onSubmit = async (values: InferType<typeof UserProfileSchema>) => {
		const data = {
			first_name: values.firstName,
			last_name: values.lastName,
			dob: values.dob,
			gender: values.gender,
		};

		const res = await mutateAsync(data);

		if (res.status !== 200) throw new Error("Something went wrong");
		navigate("/verify-photo");
	};

	const {
		values,
		errors,
		touched,
		handleBlur,
		handleChange,
		handleSubmit,
		setFieldValue,
	} = useFormik({
		initialValues: {
			firstName: "",
			lastName: "",
			dob: "",
			gender: undefined,
		},
		validationSchema: UserProfileSchema,
		onSubmit,
	});

	return (
		<>
			<div className="pt-3 w-full">
				<form onSubmit={handleSubmit} className="flex-column flex-1 gap-8">
					<div className="flex-column gap-4">
						<CustomFormField
							fieldType={FormFieldType.INPUT}
							name="firstName"
							label="First Name"
							field={{
								value: values.firstName,
							}}
							onChange={handleChange}
							onBlur={handleBlur}
							errors={errors}
							touched={touched}
						/>

						<CustomFormField
							fieldType={FormFieldType.INPUT}
							name="lastName"
							label="Last Name"
							field={{
								value: values.lastName,
							}}
							onChange={handleChange}
							onBlur={handleBlur}
							errors={errors}
							touched={touched}
						/>

						<CustomFormField
							fieldType={FormFieldType.SKELETON}
							name="dob"
							label="Date of Birth"
							errors={errors}
							onBlur={handleBlur}
							touched={touched}
							renderSkeleton={() => (
								<DatePicker
									onChange={(date: Date) => {
										const formattedDate = dayjs(date).format("DD-MM-YYYY");
										setFieldValue("dob", formattedDate);
									}}
								/>
							)}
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
					</div>

					<div className="flex-column gap-2">
						<CustomButton
							type="submit"
							title="Next"
							isLoading={isPending}
							className="w-full"
						/>

						<CustomButton
							type="button"
							title="Back"
							variant="outline"
							className="w-full"
							onClick={() => navigate(-1)}
						/>
					</div>
				</form>
			</div>
		</>
	);
}

export default UserInfo;
