import CustomFormField, {
	FormFieldType,
} from "@/components/forms/CustomFormField";
import CustomButton from "@/components/reuseables/CustomButton";
import { DatePicker } from "@/components/ui/components/Calendar";
import { SelectItem } from "@/components/ui/select";
import { genders } from "@/constants";
import { cn } from "@/lib/utils";
import { useFormik } from "formik";
import { useNavigate } from "react-router-dom";

function UserInfo() {
	//@ts-ignore
	const navigate = useNavigate();
	// const onSubmit = async (values: InferType<typeof SignUpSchema>) => {
	//@ts-ignore
	const onSubmit = async (values: any) => {};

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
			gender: "",
		},
		validationSchema: "",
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
								<>
									<DatePicker
										onChange={(date: Date) => {
											// console.log("[DATE]", format(date, "dd-MM-yyyy"));
											console.log("[DATE]", date);
											setFieldValue("dob", date);
										}}
									/>
								</>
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
						>
							{genders?.map((item: any, index: number) => (
								<SelectItem key={index} value={item?.value} className="">
									{item?.label}
								</SelectItem>
							))}
						</CustomFormField>
					</div>

					<CustomButton
						type="submit"
						title={"Next"}
						className={cn("mt-4 lg:mt-6 w-full")}
					/>
				</form>
			</div>
		</>
	);
}

export default UserInfo;
