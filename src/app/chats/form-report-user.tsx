import { useReportUser } from "@/server/actions/chat/useChat";
import FormWrapper from "@/components/forms/FormWrapper";
import CustomSubmit from "@/components/reuseables/CustomSubmit";
import CustomFormField, {
	FormFieldType,
} from "@/components/forms/CustomFormField";
import { useFormik } from "formik";
import * as yup from "yup";
import { DISCOVERY_SESSION_NAME } from "@/constants/data";
import { getFullName } from "@/lib";

export const ReportForm = ({
	activeChat,
	closeModal,
}: {
	activeChat: UserChats;
	closeModal: () => void;
}) => {
	const { mutateAsync: reportUser, isPending: isReporting } = useReportUser();

	const name = getFullName(activeChat?.other_user, "user");

	const onSubmit = async (values: { reason: string }) => {
		try {
			await reportUser({ chat_id: activeChat.chat_id, reason: values.reason });

			closeModal();
		} catch (error) {
			console.error("Error", error);
		}
	};

	const { values, errors, touched, handleBlur, handleSubmit, handleChange } =
		useFormik({
			initialValues: {
				reason: "",
			},
			validationSchema: yup.object().shape({
				reason: yup.string().required("Reason is required"),
			}),
			onSubmit,
		});

	return (
		<div className="flex-column gap-1.5">
			<h3 className="text-base font-semibold">Report {name}</h3>
			<p className="pr-2 text-foreground-100 leading-5 text-sm">
				Reporting {name} will prevent them from appearing in your{" "}
				{DISCOVERY_SESSION_NAME}
			</p>

			<FormWrapper
				containerStyles="max-w-full"
				footerSection={
					<CustomSubmit
						actionText="Send"
						cancelText="Cancel"
						isLoading={isReporting}
						handleSubmit={handleSubmit}
						handleClose={closeModal}
					/>
				}
			>
				<CustomFormField
					fieldType={FormFieldType.TEXTAREA}
					name="reason"
					label="Reason"
					labelStyles="labelStyles"
					onBlur={handleBlur}
					errors={errors}
					touched={touched}
					onChange={handleChange}
					field={{
						value: values.reason,
						placeholder: "Write your reason here",
					}}
				/>
			</FormWrapper>
		</div>
	);
};
