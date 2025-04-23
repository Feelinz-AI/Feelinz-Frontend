import CustomFormField, {
	FormFieldType,
} from "@/components/forms/CustomFormField";
import FormWrapper from "@/components/forms/FormWrapper";
import { Modal } from "@/components/ui/components/Modal";
import { useFormik } from "formik";
import { useEffect, useRef, useState } from "react";
import { genders, religions } from "@/constants/data";
import { SelectItem } from "@/components/ui/select";
import { Box, Slider } from "@mui/material/";
import { Filter, FriendsIcon, Pause } from "@/constants/icons";
import { DotsVertical } from "@/constants/icons";
import { PopoverComponent } from "@/components/ui/components/PopoverComponent";
import { useNavigate } from "react-router-dom";
import FallbackLoader, {
	BtnLoader,
} from "@/components/fallback/FallbackLoader";
import { showToast } from "@/lib/utils";
import { Label } from "@/components/ui/label";
import {
	useGetUserPreference,
	useMutateUserPreference,
} from "@/server/actions/utils/useUtils";
import { InferType } from "yup";
import { UserPreferenceSchema } from "@/schema/validation";
import { ICountry, IState } from "country-state-city";
import { useUserLocation } from "@/context/LocationContext";
import Select from "react-select";
import useHandleClickOutside from "@/hooks/useHandleClickOutside";
import CustomSubmit from "@/components/reuseables/CustomSubmit";
import usePopoverActions from "@/hooks/usePopoverActions";
import InfoModal from "./info-modal";
import { selectStyles } from "@/constants";
import { UserPreferenceType } from "@/types/api";
import { wait } from "@/lib";

const popoverList = [
	{
		label: "Take a break",
		icon: Pause,
	},
	{
		label: "Preference",
		icon: Filter,
	},
	{
		label: "Friends(Coming soon)",
		icon: FriendsIcon,
	},
];

function DropdownActions() {
	const navigate = useNavigate();
	const [openModal, setOpenModal] = useState<
		"take-break" | "preference" | "confirm" | false
	>(false);

	const [openPopover, setOpenPopover] = useState(false);
	const { contentRef, triggerRef } = useHandleClickOutside({
		open: openPopover,
		setOpen: setOpenPopover,
	});

	const onClickHandlers: { [index: number]: () => any } = {
		0: () => setOpenModal("take-break"),
		1: () => setOpenModal("preference"),
		2: () => {
			navigate("/friends");
			showToast("info", "Coming Soon!");
		},
	};

	const { loadingStates, handleItemClick } = usePopoverActions({
		list: popoverList,
		onClickHandlers,
	});

	return (
		<>
			<PopoverComponent
				ref={triggerRef}
				contentRef={contentRef}
				list={popoverList}
				trigger={
					<DotsVertical
						title={"More"}
						className="w-fit h-6 cursor-pointer"
						onClick={() => setOpenPopover(!openPopover)}
					/>
				}
				renderItem={(item, index) => {
					const { label, icon: Icon } = item;

					return (
						<li
							className="popover-item row-flex-start gap-3.5"
							onClick={() => handleItemClick(index, item?.showLoader)}
						>
							{Icon && <Icon className="size-5" />}
							<p className="flex-1">{label}</p>

							{loadingStates[index] && (
								<span>
									<BtnLoader isLoading={loadingStates[index]} />
								</span>
							)}
						</li>
					);
				}}
			/>

			<>
				{openModal && (
					<Modal
						openModal={openModal === "take-break"}
						setOpenModal={() => setOpenModal(false)}
					>
						<TakeBreakModal
							closeModal={() => setOpenModal(false)}
							setOpenModal={setOpenModal}
						/>
					</Modal>
				)}

				{openModal && (
					<Modal
						openModal={openModal === "preference"}
						setOpenModal={() => setOpenModal(false)}
						title="Partner Preferences"
					>
						<PartnerPreferences closeModal={() => setOpenModal(false)} />
					</Modal>
				)}

				{openModal && (
					<Modal openModal={openModal === "confirm"}>
						<InfoModal
							description="Are you sure you want to take a 1-Month break? During this time, your profile will be hidden, and you won't appear in searches or matches."
							action={() => null}
							actionText="Take a break"
							cancelText="Discard"
							closeModal={() => setOpenModal(false)}
						/>
					</Modal>
				)}
			</>
		</>
	);
}

export default DropdownActions;

// @ts-ignore
const TakeBreakModal = ({
	closeModal,
	setOpenModal,
}: {
	closeModal: () => void;
	setOpenModal: any;
}) => {
	const [duration, setDuration] = useState<number | null>(null);
	return (
		<div className="flex-column gap-1">
			<h3 className="text-base font-semibold">Need Some Time Away?</h3>
			<p className="pr-2 text-foreground-100 text-sm">
				How long would you like to take a break?
			</p>

			{/* Options */}
			<div className="mt-4 px-1 flex-column gap-5">
				{["1 Week", "1 Month", "1 Quarter"]?.map(
					(option: any, index: number) => {
						return (
							<div
								key={index}
								className="row-flex-start border border-border gap-2 py-3 px-3 rounded-md bg-[#FBFBFB]"
							>
								<input
									type="radio"
									name={`option-${index}`}
									// checked={answers[currentQuestion?.id]?.id === index}
									checked={duration === index}
									onChange={() => setDuration(index)}
									className="aspect-square size-5 rounded-full border border-input-200 ring-offset-background focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
								/>

								<p className="font-light tracking-tighter mt-px">{option}</p>
							</div>
						);
					}
				)}
			</div>

			<CustomSubmit
				actionText="Submit"
				cancelText="Cancel"
				handleSubmit={() => setOpenModal("confirm")}
				handleClose={closeModal}
			/>

			<></>
		</div>
	);
};

const minDistance = 10;
export const PartnerPreferences = ({
	closeModal,
}: {
	closeModal: () => void;
}) => {
	const { data: user_preference, isLoading: isLoadingPreference } =
		useGetUserPreference();
	const { mutateAsync: mutateUserPreference, isPending } =
		useMutateUserPreference();
	const { countries, states, cities, handleCountryChange, handleStateChange } =
		useUserLocation();

	const [selectedCountry, setSelectedCountry] = useState<ICountry | null>(null);
	const [selectedState, setSelectedState] = useState<IState | null>(null);
	const [userPreference, setUserPreference] = useState<UserPreferenceType>();
	const [value, setValue] = useState<number[]>([]);
	const [isLoading, setIsLoading] = useState(false);

	const hasLoaded = useRef(false);

	useEffect(() => {
		try {
			if (!hasLoaded.current) setIsLoading(true);
			if (user_preference) {
				const selected_country =
					(countries.find(
						(country) => country.name === user_preference.country
					) as any) || null;

				const selected_state =
					(states.find(
						(state) => state.name === user_preference.state
					) as any) || null;

				setUserPreference(user_preference);
				setValue([
					user_preference.min_age || 25,
					user_preference.max_age || 60,
				]);
				setSelectedCountry(selected_country);
				setSelectedState(selected_state);

				handleCountryChange(selected_country);
				handleStateChange(selected_country, selected_state);
				hasLoaded.current = true;
			}
		} catch (error: any) {
			console.error(error);
		} finally {
			setIsLoading(false);
		}
	}, [user_preference, setSelectedCountry, setSelectedState]);

	const handleChange = (
		// @ts-ignore
		event: Event,
		newValue: number | number[],
		activeThumb: number
	) => {
		if (!Array.isArray(newValue)) return;

		if (activeThumb === 0) {
			setValue([Math.min(newValue[0], value[1] - minDistance), value[1]]);
		} else {
			setValue([value[0], Math.max(newValue[1], value[0] + minDistance)]);
		}
	};

	function valuetext(value: number) {
		return `${value}°C`;
	}

	const onSubmit = async (values: InferType<typeof UserPreferenceSchema>) => {
		const data = {
			type: userPreference ? "update" : "create",
			min_age: value[0],
			max_age: value[1],
			country: (values.country as any)?.value,
			state: (values.state as any)?.value,
			city: (values.city as any)?.value,
			height: values.height,
			size: values.size,
			sign: values.zodiac_sign,
			education: values.education_level,
			faith: values.religion,
		} as any;

		try {
			const res = await mutateUserPreference(data);
			console.log("RES", res, data);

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
				city: userPreference?.city
					? ({
							label: userPreference.city,
							value: userPreference.city,
							cities:
								cities.find((c) => c.name === userPreference.city) || null,
					  } as any)
					: "",
				height: userPreference?.height || "",
				size: userPreference?.size || "",
				education_level: userPreference?.education || "",
				religion: userPreference?.faith || "",
			},
			validationSchema: UserPreferenceSchema,
			onSubmit,
			enableReinitialize: true,
		});

	if (isLoadingPreference || isLoading) {
		return (
			<div className="relative h-[500px] ">
				<FallbackLoader />
			</div>
		);
	}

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
									getAriaLabel={() => "Temperature range"}
									value={value}
									onChange={handleChange}
									valueLabelDisplay="auto"
									getAriaValueText={valuetext}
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
							value={values.country || null}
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
							value={values.state || null}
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
							value={values.city || null}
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
				selectList={religions}
				onChange={(value: any) => {
					setFieldValue("religion", value);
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
