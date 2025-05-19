import { useFormik } from "formik";
import CustomButton from "@/components/reuseables/CustomButton";
import CustomFormField, {
	FormFieldType,
} from "@/components/forms/CustomFormField";
import { Switch } from "@mui/material";
import { LoadMoreIcon, Lock } from "@/constants/icons";
import { ChangePasswordSchema } from "@/schema/validation";
import { useChangePassword } from "@/server/actions/utils/useUtils";
import { InferType } from "yup";
import { useAuth } from "@/context/AuthContext";
import { useState } from "react";
import BackArrow from "@/components/reuseables/BackArrow";
import FormWrapper from "@/components/forms/FormWrapper";

function Settings() {
	return (
		<section className="flex-column gap-8 md:gap-12 page-container">
			<div className="hidden sm:grid grid-cols-[max-content,_1fr] gap-5 items-center">
				<BackArrow />

				<h2 className="text-center md:text-2xl max-sm:ml-[-1.5rem]">
					Settings
				</h2>
			</div>

			<div className="flex-column gap-8 md:gap-12 max-w-lg overflow-hidden">
				<PasswordUpdate />
				<NotificationsUpdate />
			</div>
		</section>
	);
}

export default Settings;
function PasswordUpdate() {
	const { mutateAsync: changePassword, isPending } = useChangePassword();
	const onSubmit = async (
		values: InferType<typeof ChangePasswordSchema>,
		actions: any
	) => {
		const data = { ...values };

		try {
			await changePassword(data);

			actions.resetForm();
		} catch (error: any) {
			const message = error?.message || "Error updating password";
			console.log("Error", message);
		}
	};

	const { values, errors, touched, handleBlur, handleChange, handleSubmit } =
		useFormik({
			initialValues: {
				current_password: "",
				password: "",
				password_confirmation: "",
			},
			validationSchema: ChangePasswordSchema,
			onSubmit,
		});

	return (
		<div className="">
			<p className="text-xl xl:text-2xl font-semibold tracking-tighter">
				Update Password
			</p>

			<FormWrapper
				containerStyles="max-w-full px-1 mt-6"
				formWrapperStyles="gap-3"
				onSubmit={handleSubmit}
				isSubmitting={isPending}
			>
				<CustomFormField
					fieldType={FormFieldType.INPUT}
					name="current_password"
					label="Current password"
					labelStyles="labelStyles"
					field={{
						value: values.current_password,
						type: "password",
					}}
					onChange={handleChange}
					onBlur={handleBlur}
					errors={errors}
					iconSrc={Lock}
					touched={touched}
					tag="auth"
				/>

				<CustomFormField
					fieldType={FormFieldType.INPUT}
					name="password"
					label="New password"
					labelStyles="labelStyles"
					field={{
						value: values.password,
						type: "password",
					}}
					onChange={handleChange}
					onBlur={handleBlur}
					errors={errors}
					iconSrc={Lock}
					touched={touched}
					tag="auth"
				/>

				<CustomFormField
					fieldType={FormFieldType.INPUT}
					name="password_confirmation"
					labelStyles="labelStyles"
					label="Re enter new password"
					field={{
						value: values.password_confirmation,
						type: "password",
					}}
					onChange={handleChange}
					onBlur={handleBlur}
					errors={errors}
					iconSrc={Lock}
					touched={touched}
					tag="auth"
				/>
			</FormWrapper>
		</div>
	);
}

const NotificationsUpdate = () => {
	const { handleLogout, isLoadingAuth, handleDeleteAccount } = useAuth();
	const [isDeleting, setIsDeleting] = useState(false);

	// @ts-ignore
	const isDarkMode = false;
	const alerts: Record<string, boolean> = {
		receive_match_alert: false,
		receive_post_alert: false,
	};

	const label = { inputProps: { "aria-label": "Size switch demo" } };

	const handleChange = () => {};

	const onDelete = async () => {
		setIsDeleting(true);
		await handleDeleteAccount();

		setIsDeleting(false);
	};

	return (
		<div className="flex-column gap-5 w-full">
			<div className="flex-column gap-4 w-full">
				<p className="text-xl xl:text-2xl font-semibold tracking-tighter">
					Notifications
				</p>

				<div className="flex-column gap-3.5 w-full">
					{Object.keys(alerts).map((key, idx) => {
						const checked = alerts?.[key];
						const labelText =
							idx === 0 ? "New match alert" : "Receie new post alert";

						return (
							<div key={idx} className="row-flex-btwn">
								<p className="text-sm text-foreground-100">{labelText}</p>
								<Switch
									{...label}
									defaultChecked={checked}
									// checked={checked}
									onChange={handleChange}
								/>
							</div>
						);
					})}
				</div>
			</div>

			<div className="flex-column gap-5 w-full">
				<p className="text-xl xl:text-2xl font-semibold tracking-tighter">
					Appearance
				</p>

				<div className="flex-column gap-3.5 w-full">
					<div className="row-flex-btwn">
						<p className="text-sm text-foreground-100">Dark Mode</p>
						<span></span>
					</div>
				</div>
			</div>

			<p
				onClick={onDelete}
				className="cursor-pointer mt-1 mb-3 text-red-600 font-medium"
			>
				{isDeleting ? <LoadMoreIcon className="" /> : "Delete Account"}
			</p>

			<CustomButton
				title="Log out"
				className="w-max mb-4 disabled:!border"
				variant={"outline"}
				isLoading={isLoadingAuth}
				disabled={isLoadingAuth}
				onClick={() => handleLogout()}
			/>
		</div>
	);
};
