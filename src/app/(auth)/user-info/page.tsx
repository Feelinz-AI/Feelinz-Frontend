import CustomFormField, {
	FormFieldType,
} from "@/components/forms/CustomFormField";
import CustomButton from "@/components/reuseables/CustomButton";
import { genders } from "@/constants/data";
import { UserProfileSchema } from "@/schema/validation";
import { useFormik } from "formik";
import { useNavigate } from "react-router-dom";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/context/AuthContext";
import { DatePicker } from "@/components/ui/components/DatePicker";
import dayjs from "dayjs";
import { useEffect } from "react";

interface ProfileFormValues {
	firstName: string;
	dob: string;
	gender: "male" | "female" | "other" | undefined; // Allow null initially
}

function UserInfo() {
	const navigate = useNavigate();
	const { handleUpdateUserProfile, isLoadingAuth } = useAuth();

	const onSubmit = async (values: ProfileFormValues) => {
		const data = {
			first_name: values.firstName,
			dob: values.dob,
			gender: values.gender as string,
		};

		await handleUpdateUserProfile(data);
	};

	useEffect(() => {
		return () => {
			localStorage.removeItem("ssoRedirect");
		};
	}, []);

	const {
		values,
		errors,
		touched,
		handleBlur,
		handleChange,
		handleSubmit,
		setFieldValue,
	} = useFormik<ProfileFormValues>({
		initialValues: {
			firstName: "",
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
					<div className="flex-column gap-6">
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

						<div className="flex-column gap-1.5">
							<CustomFormField
								fieldType={FormFieldType.SKELETON}
								name="dob"
								errors={errors}
								onBlur={handleBlur}
								touched={touched}
								renderSkeleton={() => (
									<div className="flex-column gap-0.5">
										<Label className="labelStyles">Date of Birth</Label>
										<DatePicker
											value={values.dob ? dayjs(values.dob).toDate() : null}
											onChange={(date: any) => {
												const formattedDate = dayjs(date).format("DD-MM-YYYY");
												setFieldValue("dob", formattedDate);
											}}
										/>
									</div>
								)}
							/>

							<p className="italic text-xs font-light ml-1">
								Please note this information is for matching and verification
								purposes only. On the Feelinz app, your age is NEVER displayed
								to other users on the app{" "}
							</p>
						</div>

						<CustomFormField
							fieldType={FormFieldType.SELECT}
							name="gender"
							label="Gender"
							onBlur={handleBlur}
							errors={errors}
							touched={touched}
							field={{
								value: values.gender,
								placeholder: "Select Gender",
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
