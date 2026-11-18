import CustomFormField, {
	FormFieldType,
} from "@/components/forms/CustomFormField";
import { cn } from "@/lib/utils";
import { useFormik } from "formik";
import { InferType } from "yup";
import { useAuth } from "@/context/AuthContext";
import { Link } from "react-router-dom";
import { Checkbox } from "@/components/ui/checkbox";
import { SignUpSchema } from "@/schema/authSchema";
import GoogleAuth from "../_sections/GoogleAuth";
import CustomButton from "@/components/reuseables/CustomButton";
import FallbackLoader from "@/components/fallback/FallbackLoader";
import useUser from "@/hooks/useUser";

function SignUp() {
	const { isLoadingAuth, handleRegister } = useAuth();
	const { userInfo } = useUser();

	const onSubmit = async (values: InferType<typeof SignUpSchema>) => {
		const data = {
			email: values.email,
			password: values.password,
			password_confirmation: values.confirm_password,
		};

		await handleRegister(data);
	};

	const {
		values,
		errors,
		touched,
		isSubmitting,
		isValid,
		dirty,
		handleBlur,
		handleChange,
		handleSubmit,
		setFieldValue,
	} = useFormik({
		initialValues: {
			email: "",
			password: "",
			confirm_password: "",
			hasAgreedToTerms: false,
		},
		validationSchema: SignUpSchema,
		onSubmit,
	});

	if (userInfo && userInfo.is_verified) {
		return (
			<div className="w-full flex justify-center py-12">
				<FallbackLoader />
			</div>
		);
	}

	return (
		<>
			<div className="flex-column items-center gap-0.5">
				<h2 className="text-2xl md:text-3xl text-center">Create an account</h2>
				<p className="tracking-tighter text-foreground-100 font-light">
					Enter your details to sign up
				</p>
			</div>

			<div className="pt-3 w-full">
				<form onSubmit={handleSubmit} className="flex-column flex-1 gap-8">
					<div>
						<div className="flex-column gap-4">
							<CustomFormField
								fieldType={FormFieldType.INPUT}
								name="email"
								label="Email address"
								field={{
									value: values.email,
									type: "email",
								}}
								onChange={handleChange}
								onBlur={handleBlur}
								errors={errors}
								touched={touched}
							/>

							<CustomFormField
								fieldType={FormFieldType.INPUT}
								name="password"
								label="Password"
								field={{
									value: values.password,
									type: "password",
								}}
								onChange={handleChange}
								onBlur={handleBlur}
								errors={errors}
								touched={touched}
								tag="auth"
							/>

							<CustomFormField
								fieldType={FormFieldType.INPUT}
								name="confirm_password"
								label="Confirm Password"
								field={{
									value: values.confirm_password,
									type: "password",
								}}
								onChange={handleChange}
								onBlur={handleBlur}
								errors={errors}
								touched={touched}
								tag="auth"
							/>
						</div>

						<div
							className={cn(
								"group",
								errors?.["hasAgreedToTerms"] &&
									touched?.["hasAgreedToTerms"] &&
									"is-error flex-column gap-1",
							)}
						>
							<div className="mt-3.5 row-flex-btwn gap-4 ml-px text-xs">
								<div className="flex items-center gap-2">
									<Checkbox
										id="hasAgreedToTerms"
										name="hasAgreedToTerms"
										checked={values.hasAgreedToTerms}
										onCheckedChange={(value) =>
											setFieldValue("hasAgreedToTerms", value)
										}
									/>
									<label htmlFor="hasAgreedToTerms" className="leading-4">
										I agree with{" "}
										{/* <Link to="/terms" className="font-semibold hover:underline"> */}
										<span className="font-semibold">Terms</span> and{" "}
										<span className="font-semibold">Privacy Policy</span>
									</label>
								</div>

								<p className="tracking-wide text-end leading-4">
									Forgot Password?{" "}
									<Link
										to="/recover-password"
										className="font-semibold hover:underline"
									>
										Recover
									</Link>
								</p>
							</div>
							<p className="mt-0.5 ml-0.5 transition-sm hidden text-xs font-semibold text-red-500 group-[.is-error]:block group-[.is-error]:animate-in">
								{errors?.["hasAgreedToTerms"] as string}
							</p>
						</div>
					</div>

					<CustomButton
						type="submit"
						title={isSubmitting ? "Signing up..." : "Sign up"}
						className={cn("!mt-auto !w-full")}
						disabled={
							isLoadingAuth ||
							isSubmitting ||
							isValid === false ||
							dirty === false
						}
						isLoading={isLoadingAuth || isSubmitting}
					/>
				</form>

				<p className="text-xs text-center mt-3 tracking-tight">
					Already have an account yet?{" "}
					<Link
						to="/signin"
						className="font-semibold hover:underline transition"
					>
						Sign in
					</Link>
				</p>

				<GoogleAuth />
			</div>
		</>
	);
}

export default SignUp;
