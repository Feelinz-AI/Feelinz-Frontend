import * as yup from "yup";
// import { isValidPhoneNumber } from "libphonenumber-js";
import dayjs from "dayjs";
import customParseFormat from "dayjs/plugin/customParseFormat";

dayjs.extend(customParseFormat);

export const UserProfileSchema = yup.object().shape({
	firstName: yup
		.string()
		.min(2, "First name must be at least 2 characters")
		.max(50, "First name cannot exceed 50 characters")
		.matches(/^[A-Za-z\s]+$/, "First name can only contain letters and spaces")
		.required("First name is required"),
	lastName: yup
		.string()
		.min(2, "Last name must be at least 2 characters")
		.max(50, "Last name cannot exceed 50 characters")
		.matches(/^[A-Za-z\s]+$/, "Last name can only contain letters and spaces")
		.required("Last name is required"),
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
		.optional(),
	// .required("Gender is required")
});
