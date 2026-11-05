import CustomFormField, {
	FormFieldType,
} from "@/components/forms/CustomFormField";
import FormWrapper from "@/components/forms/FormWrapper";
import { Modal } from "@/components/ui/components/Modal";
import { useFormik } from "formik";
import { useEffect, useMemo, useState } from "react";
import { parseAsStringLiteral, useQueryState } from "nuqs";
import { genders, religions_preference, zodiac_signs } from "@/constants/data";
import { SelectItem } from "@/components/ui/select";
import { Box, Slider } from "@mui/material/";
import { Label } from "@/components/ui/label";
import {
	useGetUserPreference,
	useMutateUserPreference,
} from "@/server/actions/utils/useUtils";
import { InferType } from "yup";
import { UserPreferenceSchema } from "@/schema/validation";
import { ICountry, IState } from "country-state-city";
import { selectStyles } from "@/constants";
import { useUserLocation } from "@/context/LocationContext";
import { cn, showToast } from "@/lib/utils";
import {
	setBreakDuration,
	setCurrentHomeScreen,
} from "@/redux/features/appSlice";
import { useAppDispatch, useAppSelector } from "@/types";
import Select from "react-select";
import CustomSubmit from "@/components/reuseables/CustomSubmit";

const MODAL_TYPES = ["take-break", "preference", "confirm"] as const;
export type DropdownModalType = (typeof MODAL_TYPES)[number];

function UserPreference() {
	const { data: userPreference } = useGetUserPreference();
	const [modalParam, setModalParam] = useQueryState(
		"modal",
		parseAsStringLiteral(MODAL_TYPES).withOptions({ shallow: true }),
	);
	const { countries, states, cities, handleCountryChange, handleStateChange } =
		useUserLocation();

	const [selectedCountry, setSelectedCountry] = useState<ICountry | null>(null);
	const [selectedState, setSelectedState] = useState<IState | null>(null);

	useEffect(() => {
		if (!userPreference || selectedCountry || selectedState) return;
		try {
			const country =
				countries.find((c) => c.name === userPreference.country) || null;
			const state = states.find((s) => s.name === userPreference.state) || null;

			setSelectedCountry(country);
			setSelectedState(state);

			if (country) handleCountryChange(country);
			if (country && state) handleStateChange(country, state);
		} catch (error: any) {
			console.log("Error", error);
		}
	}, [
		userPreference,
		selectedCountry,
		selectedState,
		countries,
		states,
		cities,
		handleCountryChange,
		handleStateChange,
	]);

	return (
		<>
			<div className="flex-column items-center gap-3.5 w-full">
				<h2 className="text-xl sm:text-2xl font-bold text-center text-foreground tracking-tight">
					Serendipitous Seven
				</h2>

				<div className="row-flex gap-14 sm:gap-20">
					<button
						type="button"
						onClick={() => setModalParam("preference")}
						className="text-sm sm:text-base font-semibold text-foreground underline underline-offset-4 transition hover:opacity-75"
					>
						Preferences
					</button>

					<button
						type="button"
						onClick={() => setModalParam("take-break")}
						className="text-sm sm:text-base font-semibold text-foreground underline underline-offset-4 transition hover:opacity-75"
					>
						Take a Break
					</button>
				</div>
			</div>

			{modalParam === "preference" && (
				<Modal
					openModal={modalParam === "preference"}
					setOpenModal={() => setModalParam(null)}
					title="Partner Preferences"
				>
					<UserPreferenceForm
						userPreference={userPreference}
						countries={countries}
						states={states}
						selectedCountry={selectedCountry}
						selectedState={selectedState}
						setSelectedCountry={setSelectedCountry}
						setSelectedState={setSelectedState}
						handleCountryChange={handleCountryChange}
						handleStateChange={handleStateChange}
						closeModal={() => setModalParam(null)}
					/>
				</Modal>
			)}

			{modalParam === "take-break" && (
				<Modal
					openModal={modalParam === "take-break"}
					setOpenModal={() => setModalParam(null)}
				>
					<TakeBreakModal
						closeModal={() => setModalParam(null)}
						setOpenModal={setModalParam}
					/>
				</Modal>
			)}
		</>
	);
}

export default UserPreference;

const BREAK_OPTIONS = ["1 Week", "1 Month", "1 Quarter"] as const;

const TakeBreakModal = ({
	closeModal,
}: {
	closeModal: () => void;
	setOpenModal?: any;
}) => {
	const dispatch = useAppDispatch();
	const { breakDuration } = useAppSelector((state) => state.appState);
	const [duration, setDuration] = useState<string | null>(
		() => breakDuration || localStorage.getItem("breakDuration"),
	);

	const handleSubmitBreak = () => {
		if (!duration) {
			showToast("info", "Please select a break duration");
			return;
		}

		dispatch(setBreakDuration(duration));
		dispatch(setCurrentHomeScreen("break"));
		showToast("success", `Break set for ${duration}`);
		closeModal();
	};

	return (
		<div className="flex-column gap-1">
			<h3 className="text-base font-semibold">Need Some Time Away?</h3>
			<p className="pr-2 text-foreground-100 text-sm">
				How long would you like to take a break?
			</p>

			<div className="mt-4 px-1 flex-column gap-5">
				{BREAK_OPTIONS.map((option, index) => {
					const isSelected = duration === option;

					return (
						<div
							key={index}
							onClick={() => setDuration(option)}
							className={cn(
								"row-flex-start cursor-pointer border gap-2.5 py-3 px-3 rounded-md bg-background-subtle transition",
								isSelected ? "border-secondary" : "border-border",
							)}
						>
							<input
								type="radio"
								name="break-duration"
								checked={isSelected}
								onChange={() => setDuration(option)}
								className="aspect-square size-5 cursor-pointer accent-secondary rounded-full border border-input-200 ring-offset-background focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
							/>

							<p className="font-light tracking-tighter mt-px">{option}</p>
						</div>
					);
				})}
			</div>

			<CustomSubmit
				actionText="Submit"
				cancelText="Cancel"
				handleSubmit={handleSubmitBreak}
				handleClose={closeModal}
			/>
		</div>
	);
};

const minDistance = 10;

export const UserPreferenceForm = ({
	closeModal,
	userPreference,
	countries,
	states,
	selectedCountry,
	selectedState,
	setSelectedCountry,
	setSelectedState,
	handleCountryChange,
	handleStateChange,
}: {
	userPreference?: UserPreferenceType;
	countries: ICountry[];
	states: IState[];
	selectedCountry: ICountry | null;
	selectedState: IState | null;
	closeModal: () => void;
	handleCountryChange: (country: ICountry) => void;
	handleStateChange: (country: ICountry, state: IState) => void;
	setSelectedCountry: React.Dispatch<React.SetStateAction<ICountry | null>>;
	setSelectedState: React.Dispatch<React.SetStateAction<IState | null>>;
}) => {
	const { mutateAsync: mutateUserPreference, isPending } =
		useMutateUserPreference();
	const [ageRange, setAgeRange] = useState<number[]>([]);

	const countryOptions = useMemo(
		() =>
			countries.map((country) => ({
				label: country.name,
				value: country.name,
				country,
			})),
		[countries],
	);

	const stateOptions = useMemo(
		() =>
			states.map((state) => ({
				label: state.name,
				value: state.name,
				state,
			})),
		[states],
	);

	useEffect(() => {
		setAgeRange([userPreference?.min_age || 25, userPreference?.max_age || 60]);
	}, [userPreference]);

	const handleChange = (
		// @ts-ignore
		event: Event,
		newValue: number | number[],
		activeThumb: number,
	) => {
		if (!Array.isArray(newValue)) return;

		if (activeThumb === 0) {
			setAgeRange([
				Math.min(newValue[0], ageRange[1] - minDistance),
				ageRange[1],
			]);
		} else {
			setAgeRange([
				ageRange[0],
				Math.max(newValue[1], ageRange[0] + minDistance),
			]);
		}
	};

	const getAgeText = (value: number) => `${value} years`;

	const onSubmit = async (values: InferType<typeof UserPreferenceSchema>) => {
		const data = {
			type: userPreference ? "update" : "create",
			min_age: ageRange[0],
			max_age: ageRange[1],
			country: selectedCountry?.name,
			state: selectedState?.name,
			zodiac: values.zodiac,
			faith: values.religion,
		} as any;

		try {
			const res = await mutateUserPreference(data);

			if (res.status !== 200)
				throw new Error(res?.message || "Something went wrong");

			closeModal();
		} catch (error: any) {
			const message = error?.message || "Error updating password";
			console.log("Error", message);
		}
	};

	const { values, errors, touched, handleBlur, handleSubmit, setFieldValue } =
		useFormik({
			initialValues: {
				age_range: "",
				country: userPreference?.country
					? ({
							label: userPreference.country,
							value: userPreference.country,
							country:
								countries.find((c) => c.name === userPreference.country) ||
								null,
						} as any)
					: "",
				state: userPreference?.state
					? ({
							label: userPreference.state,
							value: userPreference.state,
							states:
								states.find((s) => s.name === userPreference.state) || null,
						} as any)
					: "",
				zodiac: userPreference?.zodiac || "",
				religion: userPreference?.faith || "",
			},
			validationSchema: UserPreferenceSchema,
			onSubmit,
			enableReinitialize: true,
		});

	return (
		<FormWrapper
			containerStyles="max-w-full px-1"
			footerSection={
				<CustomSubmit
					actionText={`${userPreference ? "Update" : "Create"} Preferences`}
					cancelText="Cancel"
					isLoading={isPending}
					handleSubmit={() => null}
					handleClose={closeModal}
				/>
			}
			onSubmit={handleSubmit}
		>
			<CustomFormField
				fieldType={FormFieldType.SKELETON}
				name="age_range"
				errors={errors}
				onBlur={handleBlur}
				touched={touched}
				renderSkeleton={() => (
					<>
						<p className="labelStyles">Age range</p>

						<div className="w-max mx-auto mt-5 mb-4 grid grid-cols-[max-content,1fr,max-content] place-items-center gap-3 ">
							<p className="text-base font-medium">18</p>
							{/* <Box sx={{ width: { xs: 200, sm: 280 }, marginTop: "4px" }}> */}
							<Box
								sx={{
									width: { xs: 200, sm: 280 },
									marginTop: "4px",
									"@media (max-width: 380px)": {
										width: 180, // Apply 200px width when screen size is below 380px
									},
								}}
							>
								<Slider
									getAriaLabel={() => "Age range"}
									value={ageRange}
									onChange={handleChange}
									valueLabelDisplay="auto"
									getAriaValueText={getAgeText}
									disableSwap
									min={18}
									max={80}
									step={1}
								/>
							</Box>
							<p className="text-base font-medium">80</p>
						</div>
					</>
				)}
			/>

			<CustomFormField
				fieldType={FormFieldType.SKELETON}
				name="country"
				errors={errors}
				onBlur={handleBlur}
				touched={touched}
				renderSkeleton={() => (
					<>
						<Label className="labelStyles">Country</Label>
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
							options={countryOptions}
						/>
					</>
				)}
			/>

			<CustomFormField
				fieldType={FormFieldType.SKELETON}
				name="state"
				errors={errors}
				onBlur={handleBlur}
				touched={touched}
				renderSkeleton={() => (
					<>
						<Label className="labelStyles">State/Region</Label>
						<Select
							name="state"
							isSearchable
							className="basic-multi-select"
							styles={selectStyles}
							defaultValue={values.state || null}
							placeholder={"Select State/Region"}
							isDisabled={
								!userPreference ? !values.country?.value : !selectedCountry
							}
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
							options={stateOptions}
						/>
					</>
				)}
			/>

			<CustomFormField
				fieldType={FormFieldType.SELECT}
				name="religion"
				label="Religion"
				labelStyles="labelStyles"
				onBlur={handleBlur}
				errors={errors}
				touched={touched}
				field={{
					value: values.religion,
					placeholder: "",
				}}
				selectList={religions_preference}
				onChange={(value: any) => {
					setFieldValue("religion", value);
				}}
			/>

			<CustomFormField
				fieldType={FormFieldType.SELECT}
				name="zodiac"
				label="Zodiac Sign"
				labelStyles="labelStyles"
				onBlur={handleBlur}
				errors={errors}
				touched={touched}
				field={{
					value: values.zodiac,
					placeholder: "",
				}}
				selectList={zodiac_signs}
				onChange={(value: any) => {
					setFieldValue("zodiac", value);
				}}
			/>
		</FormWrapper>
	);
};
// @ts-ignore
const Help = ({ closeModal }: { closeModal: () => void }) => {
	// @ts-ignore
	const onSubmit = async (values: any) => {
		try {
		} catch (error: any) {}
	};

	const { values, errors, touched, handleBlur, handleSubmit, handleChange } =
		useFormik({
			initialValues: {
				message: "",
			},
			validationSchema: "",
			onSubmit,
		});

	return (
		<div className="flex-column gap-1">
			<h3 className="text-base">Need Assistance.</h3>
			<p className="pr-2 text-foreground-100 text-sm">
				Let us know how we can help you. Our support team will get back to you
				as soon as possible.
			</p>

			<FormWrapper
				containerStyles="max-w-full px-1"
				footerSection={
					<CustomSubmit
						actionText="Send"
						handleSubmit={() => null}
						handleClose={closeModal}
					/>
				}
				onSubmit={handleSubmit}
			>
				<CustomFormField
					fieldType={FormFieldType.TEXTAREA}
					name="message"
					label="Message"
					onBlur={handleBlur}
					errors={errors}
					touched={touched}
					onChange={handleChange}
					field={{
						value: values.message,
						placeholder: "Write your message here",
					}}
				/>
			</FormWrapper>
		</div>
	);
};

// @ts-ignore
const InviteAFriend = ({ closeModal }: { closeModal: () => void }) => {
	// @ts-ignore
	const onSubmit = async (values: any) => {
		try {
		} catch (error: any) {}
	};

	const {
		values,
		errors,
		touched,
		handleBlur,
		handleSubmit,
		setFieldValue,
		handleChange,
	} = useFormik({
		initialValues: {
			friend_name: "",
			gender: "",
			friend_email: "",
		},
		validationSchema: "",
		onSubmit,
	});

	return (
		<div className="flex-column gap-2">
			<h3 className="text-base">Share the Love!</h3>
			<p className="pr-2 text-foreground-100 text-sm">
				Invite your friends to join the fun and start their journey to
				meaningful connections. They’ll thank you later!
			</p>

			<FormWrapper
				containerStyles="max-w-full px-1"
				footerSection={
					<CustomSubmit
						actionText="Submit"
						handleSubmit={() => null}
						handleClose={closeModal}
					/>
				}
				onSubmit={handleSubmit}
			>
				<CustomFormField
					fieldType={FormFieldType.INPUT}
					name="friend_name"
					label="Friend's Name"
					field={{
						value: values.friend_name,
					}}
					onChange={handleChange}
					onBlur={handleBlur}
					errors={errors}
					touched={touched}
				/>

				<CustomFormField
					fieldType={FormFieldType.SKELETON}
					name="gender"
					errors={errors}
					onBlur={handleBlur}
					touched={touched}
					renderSkeleton={() => (
						<>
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
						</>
					)}
				/>

				<CustomFormField
					fieldType={FormFieldType.INPUT}
					name="friend_email"
					label="Friend's email address"
					field={{
						value: values.friend_email,
					}}
					onChange={handleChange}
					onBlur={handleBlur}
					errors={errors}
					touched={touched}
				/>
			</FormWrapper>
		</div>
	);
};
