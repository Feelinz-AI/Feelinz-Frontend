import * as yup from "yup";
import dayjs from "dayjs";
import customParseFormat from "dayjs/plugin/customParseFormat";
import { education_levels, religions, zodiac_signs } from "@/constants/data";
dayjs.extend(customParseFormat);

const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).+$/;

// Schema for select-like fields (country, state, city)
const selectSchema = yup.mixed().optional();
// .test(
//   "is-valid-select",
//   "Invalid selection format",
//   (value) =>
//     value === "" ||
//     value == null ||
//     (typeof value === "string" && value.length > 0) ||
//     (typeof value === "object" &&
//       value != null &&
//       "value" in value &&
//       typeof value.value === "string")
// );

export const UserProfileSchema = yup.object().shape({
	firstName: yup
		.string()
		.min(2, "First name must be at least 2 characters")
		.max(50, "First name cannot exceed 50 characters")
		.matches(/^[A-Za-z\s]+$/, "First name can only contain letters and spaces")
		.required("First name is required"),
	dob: yup
		.string()
		.required("Date of birth is required")
		.test("valid-date", "Invalid date format (use DD-MM-YYYY)", (value) => {
			if (!value) return false;
			// Check if the date matches d-m-Y or dd-mm-yyyy
			const isValidFormat = dayjs(value, "DD-MM-YYYY", true).isValid();
			return isValidFormat;
		})
		.test("past-date", "Date of birth must be in the past", (value) => {
			if (!value) return false;
			return dayjs(value, "DD-MM-YYYY").isBefore(dayjs());
		}),
	// .test("min-age", "You must be at least 18 years old", (value) => {
	// 	if (!value) return false;
	// 	return dayjs().diff(dayjs(value, "D-M-YYYY"), "year") >= 18;
	// }),
	gender: yup
		.string()
		.oneOf(["male", "female", "other"], "Please select a valid gender")
		.nullable()
		.required("Gender is required"),
});

export const UserPreferenceSchema = yup.object().shape({
	age_range: yup
		.string()
		.optional()
		.matches(
			/^\d{1,3}-\d{1,3}$/,
			"Age range must be in the format 'min-max' (e.g., '18-25')"
		),
	country: yup.mixed().optional(),
	state: yup.mixed().optional(),
	city: yup.mixed().optional(),
	height: yup.string().optional(),
	size: yup.string().optional(),
	zodiac_sign: yup
		.string()
		.optional()
		.oneOf(
			zodiac_signs.map((sign) => sign.value),
			"Invalid zodiac sign"
		),
	education_level: yup
		.string()
		.optional()
		.oneOf(
			education_levels.map((level) => level.value),
			"Invalid education level"
		),
	religion: yup.string().optional(),
});

export const EditBioSchema = yup.object().shape({
	first_name: yup
		.string()
		.required("First name is required")
		.matches(
			/^[a-zA-Z\s-]+$/,
			"First name can only contain letters, spaces, or hyphens"
		)
		.min(2, "First name must be at least 2 characters")
		.max(50, "First name cannot exceed 50 characters"),
	gender: yup
		.string()
		.required("Gender is required")
		.oneOf(["male", "female", "other"], "Invalid gender selection"),
	age: yup
		.string()
		.test("valid-date", "Invalid date format (use DD-MM-YYYY)", (value) => {
			if (!value) return false;
			// Check if the date matches d-m-Y or dd-mm-yyyy
			const isValidFormat = dayjs(value, "DD-MM-YYYY", true).isValid();
			return isValidFormat;
		}),
	// age: yup.date().nullable().typeError("Invalid date format").required("Date of birth is required")
	// .test("min-age", "You must be at least 18 years old", (value) => {
	// 	return value ? dayjs().diff(dayjs(value), "year") >= 18 : false;
	// })
	//  .test("max-age", "Date of birth cannot be in the future", (value) => {
	// return value ? dayjs(value).isBefore(dayjs()) || dayjs(value).isSame(dayjs(), "day") : false;
	// }),
	country: selectSchema,
	state: selectSchema,
	city: selectSchema,
	occupation: yup
		.string()
		.optional()
		.max(100, "Occupation cannot exceed 100 characters"),
	faith: yup
		.string()
		.optional()
		.oneOf(
			religions.map((level) => level.value),
			"Invalid faith selection"
		),
});

export const ChangePasswordSchema = yup.object().shape({
	current_password: yup
		.string()
		.required("Current password is required")
		.min(1, "Current password cannot be empty"),
	password: yup
		.string()
		.required("New password is required")
		.min(8, "Password must be at least 8 characters long")
		.matches(
			// /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]+$/,
			passwordRegex,
			"Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character"
		),
	password_confirmation: yup
		.string()
		.required("Confirm password is required")
		.oneOf([yup.ref("password")], "Passwords must match"),
});
