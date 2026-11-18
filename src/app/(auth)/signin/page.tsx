import { useFormik } from "formik";
import { InferType } from "yup";
import { useAuth } from "@/context/AuthContext";
import { Link, useLocation } from "react-router-dom";
import { Checkbox } from "@/components/ui/checkbox";
import CustomButton from "@/components/reuseables/CustomButton";
import CustomFormField, {
	FormFieldType,
} from "@/components/forms/CustomFormField";
import { Envelope, LockIcon } from "@/constants/icons";
import { SignInSchema } from "@/schema/authSchema";
import GoogleAuth from "../_sections/GoogleAuth";
import FallbackLoader from "@/components/fallback/FallbackLoader";
import useUser from "@/hooks/useUser";

function SignIn() {
	const location = useLocation();
	const { handleLogin, isLoadingAuth } = useAuth();
	const { userInfo } = useUser();

	const onSubmit = async (values: InferType<typeof SignInSchema>) => {
		const returnTo = location.state?.returnTo || "/explore";

		await handleLogin(
			values?.email,
			values?.password,
			values.rememberMe,
			returnTo,
		);
	};

	const {
		values,
		errors,
		touched,
		isSubmitting,
		setFieldValue,
		handleBlur,
		handleChange,
		handleSubmit,
	} = useFormik({
		initialValues: {
			email: "",
			password: "",
			rememberMe: false,
		},
		validationSchema: SignInSchema,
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
			<div className="flex-column items-center gap-2">
				<h2 className="text-2xl md:text-3xl">Welcome back!</h2>
				<p className="tracking-tighter text-foreground-100 font-light">
					Feeling ready to find your perfect match?
				</p>
			</div>

			<div className="pt-3.5 w-full">
				<form
					onSubmit={handleSubmit}
					className="flex-column  w-full flex-1 gap-8"
				>
					<div>
						<div className="flex-column gap-5">
							<CustomFormField
								fieldType={FormFieldType.INPUT}
								name="email"
								label="Email"
								field={{
									value: values.email,
									placeholder: "",
									type: "email",
								}}
								onChange={handleChange}
								onBlur={handleBlur}
								errors={errors}
								iconSrc={Envelope}
								touched={touched}
								tag="auth"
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
								iconSrc={LockIcon}
								touched={touched}
								tag="auth"
							/>
						</div>

						<div className="mt-3.5 row-flex-btwn gap-4 ml-px text-xs">
							<div className="flex items-center gap-2">
								<Checkbox
									id="rememberMe"
									name="rememberMe"
									checked={values.rememberMe}
									onCheckedChange={(value) =>
										setFieldValue("rememberMe", value)
									}
								/>
								<label htmlFor="rememberMe" className="leading-4">
									Remember me
								</label>
							</div>

							<p className="tracking-wide text-end leading-4">
								Forgot Password?{" "}
								<Link to="/recover-password" className="font-semibold">
									Recover
								</Link>
							</p>
						</div>
					</div>

					<CustomButton
						type="submit"
						title={isSubmitting ? "Signing in..." : "Sign in"}
						disabled={isLoadingAuth}
						isLoading={isLoadingAuth}
						className="w-full mt-4"
					/>
				</form>

				<p className="text-xs text-center mt-3 tracking-tight">
					Don't have an account yet?{" "}
					<Link
						to="/signup"
						className="font-semibold hover:underline transition"
					>
						Sign up
					</Link>
				</p>

				<GoogleAuth />
			</div>
		</>
	);
}

export default SignIn;
