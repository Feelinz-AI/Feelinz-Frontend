import CustomSubmit from "@/components/reuseables/CustomSubmit";
import CustomFormField, {
	FormFieldType,
} from "@/components/forms/CustomFormField";
import FormWrapper from "@/components/forms/FormWrapper";
import CustomButton from "@/components/reuseables/CustomButton";
import { Modal } from "@/components/ui/components/Modal";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useFormik } from "formik";
import { useState } from "react";

function Bio() {
	const [openModal, setOpenModal] = useState<
		"edit-bio" | "compatibility-test" | false
	>(false);

	const profile = [
		{
			label: "First name",
			value: "Blessing",
		},
		{
			label: "Gender",
			value: "Female",
		},
		{
			label: "Age",
			value: "23",
		},
		{
			label: "Height",
			value: "Average",
		},
		{
			label: "Size",
			value: "Average",
		},
	];

	const bio = [
		{
			label: "Country of residence",
			value: "Nigeria",
		},
		{
			label: "State/Province of residence",
			value: "Lagos",
		},
		{
			label: "City of residence",
			value: "Ikeja",
		},
		{
			label: "Occupation",
			value: "Product Designer",
		},
		{
			label: "Highest level of education",
			value: "Masters Degree",
		},
	];

	return (
		<>
			<div className="flex-column gap-10">
				<ul className="min-[500px]:grid-cols-[repeat(auto-fit,_minmax(280px,_1fr))] grid-cols-1 grid gap-x-4 gap-y-4">
					<li className="w-full pt-3.5 pb-4 px-3 flex-column gap-6 rounded-md border border-border max-w-[350px] mx-auto">
						<div className="row-flex-btwn gap-4">
							<p className="font-medium text-base">Profile</p>
							<p className="link" onClick={() => setOpenModal("edit-bio")}>
								Edit
							</p>
						</div>

						<div className="flex-column gap-3.5">
							<div className="flex-column gap-4">
								{profile.map((item, idx) => {
									return (
										<div key={idx} className="flex-column gap-1">
											<Label className="ml-px text-xs tracking-tight">
												{item.label}
											</Label>

											<Input
												name={item.label}
												value={item.value}
												readOnly
												className={""}
											/>
										</div>
									);
								})}
							</div>
						</div>
					</li>

					<li className="w-full pt-3.5 pb-4 px-3 flex-column gap-6 rounded-md border border-border max-w-[350px] mx-auto">
						<div className="row-flex-btwn gap-4">
							<p className="font-medium text-base">Personal</p>
							<p className="link" onClick={() => setOpenModal("edit-bio")}>
								Edit
							</p>
						</div>

						<div className="flex-column gap-3.5">
							<div className="flex-column gap-4">
								{bio.map((item, idx) => {
									return (
										<div key={idx} className="flex-column gap-1">
											<Label className="ml-px text-xs tracking-tight">
												{item.label}
											</Label>

											<Input
												name={item.label}
												value={item.value}
												readOnly
												className={""}
											/>
										</div>
									);
								})}
							</div>
						</div>
					</li>
				</ul>

				<div className="flex-column gap-2.5 items-center">
					<CustomButton
						title="Take Compatibility Test"
						className="rounded-full px-8 py-4"
						variant={"accent"}
						onClick={() => setOpenModal("compatibility-test")}
					/>
					<p className="font-medium text-foreground-100 text-center">
						Lets help you find suitable partner for you
					</p>
				</div>
			</div>

			{openModal && (
				<Modal
					openModal={openModal === "edit-bio"}
					setOpenModal={() => setOpenModal(false)}
				>
					<EditBioModal closeModal={() => setOpenModal(false)} />
				</Modal>
			)}

			{openModal && (
				<Modal
					openModal={openModal === "compatibility-test"}
					setOpenModal={() => setOpenModal(false)}
				>
					<div className="flex-column mt-2 sm:mt-4 mb-1.5 items-center gap-2">
						<h2 className="text-center">Get Closer to Your Match!</h2>
						<p className="max-w-[38ch] text-base text-center text-foreground-100 leading-5">
							5 short and fun questions to help us get to know you better.
						</p>

						<CustomSubmit
							handleSubmit={() => null}
							handleClose={() => setOpenModal(false)}
						/>
					</div>
				</Modal>
			)}
		</>
	);
}

export default Bio;

const education_levels = [{ label: "University Degree", value: "uni" }];
const social_class_list = [{ label: "Middle Class", value: "middle" }];

const EditBioModal = ({ closeModal }: { closeModal: () => void }) => {
	// @ts-ignore
	const onSubmit = async (values: any, actions: any) => {
		try {
		} catch (error: any) {}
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
			job_title: "",
			education: "",
			social_class: "",
		},
		validationSchema: "",
		onSubmit,
	});

	return (
		<div className="flex-column gap-2">
			<p className="font-medium text-base">Social</p>

			<FormWrapper
				btnStyles=""
				containerStyles="max-w-full px-1"
				footerSection={
					<div className="flex-column min-[500px]:grid grid-cols-[1fr_1fr] gap-x-4 gap-y-2 mt-10">
						<CustomButton
							title="Update"
							type="submit"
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
					name="job_title"
					label="I currently work as a/an"
					onBlur={handleBlur}
					errors={errors}
					touched={touched}
					onChange={handleChange}
					field={{
						value: values.job_title,
						autoComplete: "off",
					}}
				/>

				<CustomFormField
					fieldType={FormFieldType.SELECT}
					name="education"
					label="Highest Level of Education"
					onBlur={handleBlur}
					errors={errors}
					touched={touched}
					field={{
						value: values.education,
					}}
					selectList={education_levels}
					onChange={(value: any) => {
						setFieldValue("education", value);
					}}
				/>

				<CustomFormField
					fieldType={FormFieldType.SELECT}
					name="social_class"
					label="Social Class"
					onBlur={handleBlur}
					errors={errors}
					touched={touched}
					field={{
						value: values.social_class,
						placeholder: "",
					}}
					selectList={social_class_list}
					onChange={(value: any) => {
						setFieldValue("social_class", value);
					}}
				/>
			</FormWrapper>
		</div>
	);
};
