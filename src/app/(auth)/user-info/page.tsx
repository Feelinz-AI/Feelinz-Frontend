import CustomFormField, {
	FormFieldType,
} from "@/components/forms/CustomFormField";
import CustomButton from "@/components/reuseables/CustomButton";
import { genders } from "@/constants/data";
import { UserProfileSchema } from "@/schema/validation";
import { useFormik } from "formik";
import { useNavigate } from "react-router-dom";
import { InferType } from "yup";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/context/AuthContext";
import dayjs from "dayjs";

function UserInfo() {
	const navigate = useNavigate();
	const { handleUpdateUserProfile, isLoadingAuth } = useAuth();

	const onSubmit = async (values: InferType<typeof UserProfileSchema>) => {
		const data = {
			first_name: values.firstName,
			last_name: values.lastName,
			dob: values.dob,
			gender: values.gender as string,
		};

		await handleUpdateUserProfile(data);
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
			gender: null,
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
							errors={errors}
							onBlur={handleBlur}
							touched={touched}
							renderSkeleton={() => (
								<div className="flex-column gap-0.5">
									<Label className="labelStyles">Date of Birth</Label>
									{/* <div className="w-full overflow-hidden rounded-md border border-input bg-background shadow-sm"> */}
									<DatePicker
										defaultValue={dayjs(values.dob)}
										format="DD-MM-YYYY"
										onChange={(date: any) => {
											const formattedDate = dayjs(date).format("DD-MM-YYYY");
											setFieldValue("dob", formattedDate);
										}}
									/>
									{/* </div> */}
								</div>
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
							isLoading={isLoadingAuth}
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
