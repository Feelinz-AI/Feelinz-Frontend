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
			"Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character"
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
			"Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character"
		)
		.min(8, "Password must be at least 8 characters"),
	password_confirmation: yup
		.string()
		.oneOf([yup.ref("password"), undefined], "Passwords must match")
		.required("Please confirm your new password"),
});

export const PasswordSchema = yup.object().shape({
	otpValue: yup
		.string()
		.matches(/^\d{6}$/, "OTP must be a 6-digit number")
		.required("OTP is required"),
	new_password: yup
		.string()
		.min(8, "New password must be at least 8 characters")
		.matches(
			passwordRegex,
			"Password must contain at least 1 uppercase letter, 1 lowercase letter, 1 digit, and 1 special character"
		)
		.required("Password is required"),
	confirm_password: yup
		.string()
		.oneOf([yup.ref("new_password"), undefined], "Passwords must match")
		.required("Please confirm your new password"),
});
