import CustomFormField, {
	FormFieldType,
} from "@/components/forms/CustomFormField";
import FormWrapper from "@/components/forms/FormWrapper";
import CustomButton from "@/components/reuseables/CustomButton";
import { useUpdateUserInfo } from "@/server/actions/profile/useProfile";
import { useFormik } from "formik";
import {
	education_levels,
	religions,
	genders,
	heights,
	sizes,
} from "@/constants/data";
import dayjs from "dayjs";
import { Label } from "@/components/ui/label";

import Select from "react-select";

import { selectStyles } from "@/constants";
import { useUserLocation } from "@/context/LocationContext";
import { useEffect, useState } from "react";
import { ICountry, IState } from "country-state-city";
import { DatePicker } from "@/components/ui/components/Calendar";
import { InferType } from "yup";
import { EditBioSchema } from "@/schema/validation";
import { UserType } from "@/types/api";
// import { DatePicker } from "@mui/x-date-pickers/DatePicker";

export const EditProfileModal = ({
	closeModal,
	profile,
}: {
	profile: UserType;
	closeModal: () => void;
}) => {
	const { mutateAsync: updateMutation, isPending } = useUpdateUserInfo();
	const onSubmit = async (
		values: InferType<typeof EditBioSchema>,
		actions: any
	) => {
		try {
			const data: any = {
				first_name: values.first_name,
				gender: values.gender,
				dob: values.age ? dayjs(values.age).format("DD-MM-YYYY") : "",
				height: values.height,
				size: values.size,
				faith: values.faith,
			};
			const res = await updateMutation(data);

			if (res.status !== 200)
				throw new Error(res?.message || "Something went wrong");

			actions?.resetForm();
			closeModal();
		} catch (error: any) {
			const message = error?.message || "Error updating profile";
			console.log("Error", message);
		}
	};

	const {
		values,
		errors,
		touched,
		handleChange,
		handleBlur,
		handleSubmit,
		setFieldValue,
	} = useFormik({
		initialValues: {
			first_name: profile.first_name || "",
			gender: profile.gender || "",
			age: profile.dob
				? dayjs(profile.dob, "YYYY-MM-DD").toDate()
				: (undefined as any),
			height: profile.height || "average",
			size: profile.size || "",
			faith: profile.faith || "",
		},
		validationSchema: EditBioSchema,
		onSubmit,
	});

	return (
		<div className="flex-column gap-2">
			<p className="font-medium text-base">Edit Profile</p>

			<FormWrapper
				btnStyles=""
				containerStyles="max-w-full px-1"
				footerSection={
					<div className="flex-column min-[500px]:grid grid-cols-[1fr_1fr] gap-x-4 gap-y-2 mt-10">
						<CustomButton
							title="Update"
							type="submit"
							isLoading={isPending}
							className="flex-1 max-[500px]:order-1 w-full"
						/>
						<CustomButton
							title="Cancel"
							type="button"
							variant="outline"
							onClick={closeModal}
							className="flex-1 max-[500px]:order-2 w-full"
						/>
					</div>
				}
				onSubmit={handleSubmit}
			>
				<CustomFormField
					fieldType={FormFieldType.INPUT}
					name="first_name"
					label="First name"
					onBlur={handleBlur}
					errors={errors}
					touched={touched}
					onChange={handleChange}
					field={{
						value: values.first_name,
					}}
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

				<CustomFormField
					fieldType={FormFieldType.SKELETON}
					name="age"
					errors={errors}
					onBlur={handleBlur}
					touched={touched}
					renderSkeleton={() => (
						<div className="flex-column gap-0.5">
							<Label className="labelStyles">Age</Label>
							<DatePicker
								value={values.age!}
								onChange={(date: any) => {
									const formattedDate = dayjs(date).format("DD-MM-YYYY");
									setFieldValue("age", formattedDate);
								}}
							/>
						</div>
					)}
				/>

				<CustomFormField
					fieldType={FormFieldType.SELECT}
					name="height"
					label="Height"
					onBlur={handleBlur}
					errors={errors}
					touched={touched}
					field={{
						value: values.height,
						placeholder: "",
					}}
					onChange={(value: any) => {
						setFieldValue("height", value);
					}}
					selectList={heights}
				/>

				<div className="row-flex-btwn gap-3">
					<CustomFormField
						fieldType={FormFieldType.SELECT}
						name="size"
						label="Size"
						onBlur={handleBlur}
						errors={errors}
						touched={touched}
						field={{
							value: values.size,
							placeholder: "",
						}}
						onChange={(value: any) => {
							setFieldValue("size", value);
						}}
						selectList={sizes}
					/>

					<CustomFormField
						fieldType={FormFieldType.SELECT}
						name="faith"
						label="Faith"
						onBlur={handleBlur}
						errors={errors}
						touched={touched}
						field={{
							value: values.faith,
							placeholder: "",
						}}
						onChange={(value: any) => {
							setFieldValue("faith", value);
						}}
						selectList={religions}
					/>
				</div>
			</FormWrapper>
		</div>
	);
};

export const EditPersonalModal = ({
	closeModal,
	profile,
}: {
	profile: UserType;
	closeModal: () => void;
}) => {
	const { mutateAsync: updateMutation, isPending } = useUpdateUserInfo();
	const { countries, states, cities, handleCountryChange, handleStateChange } =
		useUserLocation();
	const [selectedCountry, setSelectedCountry] = useState<ICountry | null>(null);
	const [selectedState, setSelectedState] = useState<IState | null>(null);

	useEffect(() => {
		if (!profile || selectedCountry || selectedState) return;

		const country = countries.find((c) => c.name === profile.country) || null;
		const state = states.find((s) => s.name === profile.state) || null;

		setSelectedCountry(country);
		setSelectedState(state);

		if (country) handleCountryChange(country);
		if (country && state) handleStateChange(country, state);
	}, [profile]);

	const onSubmit = async (values: any, actions: any) => {
		try {
			const data = {
				country: selectedCountry?.name,
				state: selectedState?.name,
				city: values.city.value,
				occupation: values.occupation,
				education: values.education,
			};
			const res = await updateMutation(data);

			if (res.status !== 200)
				throw new Error(res?.message || "Something went wrong");

			actions?.resetForm();
			closeModal();
		} catch (error: any) {
			const message = error?.message || "Error updating profile";
			console.log("Error", message);
		}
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
			// country: profile.country || "",
			// state: profile.state || "",
			// city: profile.city || "",
			country: profile?.country
				? ({
						label: profile.country,
						value: profile.country,
						country: countries.find((c) => c.name === profile.country) || null,
				  } as any)
				: "",
			state: profile?.state
				? ({
						label: profile.state,
						value: profile.state,
						states: states.find((s) => s.name === profile.state) || null,
				  } as any)
				: "",
			city: profile?.city
				? ({
						label: profile.city,
						value: profile.city,
						cities: cities.find((c) => c.name === profile.city) || null,
				  } as any)
				: "",
			occupation: profile.occupation || "",
			education: profile.education || "",
		},
		validationSchema: "",
		onSubmit,
		enableReinitialize: true,
	});

	return (
		<div className="flex-column gap-2">
			<p className="font-medium text-base">Edit Personal</p>

			<FormWrapper
				btnStyles=""
				containerStyles="max-w-full px-1"
				footerSection={
					<div className="flex-column min-[500px]:grid grid-cols-[1fr_1fr] gap-x-4 gap-y-2 mt-10">
						<CustomButton
							title="Update"
							type="submit"
							isLoading={isPending}
							className="flex-1 max-[500px]:order-1 w-full"
						/>
						<CustomButton
							title="Cancel"
							type="button"
							variant="outline"
							onClick={closeModal}
							className="flex-1 max-[500px]:order-2 w-full"
						/>
					</div>
				}
				onSubmit={handleSubmit}
			>
				<CustomFormField
					fieldType={FormFieldType.SKELETON}
					name="country"
					errors={errors}
					onBlur={handleBlur}
					touched={touched}
					renderSkeleton={() => (
						<>
							<Label className="labelStyles">Country of residence</Label>
							<Select
								name="country"
								isSearchable
								className="basic-multi-select"
								styles={selectStyles}
								defaultValue={values.country || null}
								classNames={{
									control: (state) =>
										state.isFocused ? "border-gray-400" : "border-gray-200",
								}}
								placeholder={"Select Country"}
								onChange={(item: any) => {
									const selected_country = {
										label: item.label,
										value: item.label,
										country: item.country,
									};
									setFieldValue("country", selected_country);
									setSelectedCountry(item.country);
									handleCountryChange(item.country);
								}}
								options={countries.map((country) => ({
									label: country.name,
									value: country.name,
									country,
								}))}
							/>
						</>
					)}
				/>

				{/* <CustomFormField
					fieldType={FormFieldType.SELECT}
					name="country"
					label="Country of residence"
					onBlur={handleBlur}
					errors={errors}
					touched={touched}
					field={{
						value: values.country,
						placeholder: "",
					}}
					onChange={(item: any) => {
						setFieldValue("country", item.label);
						setSelectedCountry(item.country);
						handleCountryChange(item.country);
					}}
					selectList={countries.map((country) => ({
						label: country.name,
						value: country.isoCode,
						country: country,
					}))}
				/> */}

				<CustomFormField
					fieldType={FormFieldType.SKELETON}
					name="state"
					errors={errors}
					onBlur={handleBlur}
					touched={touched}
					renderSkeleton={() => (
						<>
							<Label className="labelStyles">State/Province of residence</Label>
							<Select
								name="state"
								isSearchable
								className="basic-multi-select"
								styles={selectStyles}
								defaultValue={values.state || null}
								placeholder={"Select State/Region"}
								isDisabled={!selectedCountry}
								onChange={(item: any) => {
									if (!selectedCountry) return;
									const selected_state = {
										label: item.label,
										value: item.label,
										state: item.state,
									};

									setFieldValue("state", selected_state);
									setSelectedState(item.state);
									handleStateChange(selectedCountry!, item.state);
								}}
								options={states.map((state) => ({
									label: state.name,
									value: state.name,
									state: state,
								}))}
							/>
						</>
					)}
				/>

				<CustomFormField
					fieldType={FormFieldType.SKELETON}
					name="city"
					errors={errors}
					onBlur={handleBlur}
					touched={touched}
					renderSkeleton={() => (
						<>
							<Label className="labelStyles">City of residence</Label>
							<Select
								name="city"
								isSearchable
								className="basic-multi-select"
								styles={selectStyles}
								defaultValue={values.city || null}
								placeholder={"Select city of residence"}
								isDisabled={!selectedState}
								onChange={(item: any) => {
									const selected_city = {
										label: item.label,
										value: item.label,
										city: item.city,
									};
									setFieldValue("city", selected_city);
								}}
								options={cities.map((city) => ({
									label: city.name,
									value: city.name,
									city: city,
								}))}
							/>
						</>
					)}
				/>

				<CustomFormField
					fieldType={FormFieldType.INPUT}
					name="occupation"
					label="Occupation"
					onBlur={handleBlur}
					errors={errors}
					touched={touched}
					field={{
						value: values.occupation,
						placeholder: "",
					}}
					onChange={handleChange}
				/>

				<CustomFormField
					fieldType={FormFieldType.SELECT}
					name="education"
					label="Highest level of education"
					onBlur={handleBlur}
					errors={errors}
					touched={touched}
					field={{
						value: values.education,
					}}
					onChange={(value: any) => {
						setFieldValue("education", value);
					}}
					selectList={education_levels}
				/>
			</FormWrapper>
		</div>
	);
};
