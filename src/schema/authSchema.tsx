import * as yup from "yup";

const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).+$/;

export const SignUpSchema = yup.object().shape({
	email: yup
		.string()
		.email("Invalid email address")
		.required("Email is required"),
	password: yup
		.string()
		.required("Password is required")
		.matches(
			passwordRegex,
			"Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character",
		)
		.min(8, "Password must be at least 8 characters"),
	confirm_password: yup
		.string()
		.oneOf([yup.ref("password"), undefined], "Passwords must match")
		.required("Please confirm your new password"),
	hasAgreedToTerms: yup
		.boolean()
		.oneOf([true], "You must agree to the terms and conditions"),
});

export const SignInSchema = yup.object().shape({
	email: yup
		.string()
		.email("Invalid email address")
		.required("Email is required"),
	password: yup.string().required("Password is required"),
	rememberMe: yup.boolean().optional(),
});

export const ResetPasswordSchema = yup.object().shape({
	password: yup
		.string()
		.required("Password is required")
		.matches(
			passwordRegex,
			"Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character",
		)
		.min(8, "Password must be at least 8 characters"),
	password_confirmation: yup
		.string()
		.oneOf([yup.ref("password"), undefined], "Passwords must match")
		.required("Please confirm your new password"),
});
