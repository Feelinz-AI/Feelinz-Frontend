import { Input } from "../ui/input";
import { cn } from "@/lib/utils";
import { FormikErrors, FormikTouched } from "formik";
import { FocusEventHandler, KeyboardEventHandler, useState } from "react";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "../ui/select";
import { Label } from "../ui/label";
import { Checkbox } from "../ui/checkbox";
import { Textarea } from "../ui/textarea";
import CustomIcon from "../reuseables/CustomIcon";
import { Eye, EyeOff } from "@/constants/icons";

export enum FormFieldType {
	INPUT = "input",
	TEXTAREA = "textarea",
	CHECKBOX = "checkbox",
	RADIO = "radio",
	SELECT = "select",
	SKELETON = "skeleton",
}

interface CustomProps {
	name: string;
	field?: {
		value: any;
		type?: string;
		placeholder?: string;
		autoComplete?: string;
	};
	isShowPasswordError?: boolean;
	containerStyles?: string;
	fieldType: FormFieldType;
	label?: string;
	tag?: string;
	iconSrc?: any;
	dir?: "left" | "right";
	disabled?: boolean;
	selectList?: Array<any>;
	labelStyles?: string;
	children?: React.ReactNode;
	errors?: FormikErrors<any>;
	touched?: FormikTouched<any>;
	required?: boolean;
	inputStyles?: string;
	errorStyles?: string;
	selectContainerStyles?: string;
	renderSkeleton?: (field: any) => React.ReactNode;
	onKeyDown?: KeyboardEventHandler<HTMLInputElement | HTMLTextAreaElement>;
	onChange?: any;
	onBlur?: FocusEventHandler<HTMLInputElement | HTMLTextAreaElement>;
}

const RenderInput = ({ props }: { props: CustomProps }) => {
	const {
		field,
		label,
		fieldType,
		name,
		onBlur,
		onChange,
		inputStyles,
		selectContainerStyles,
		containerStyles,
		iconSrc: IconSrc,
		selectList,
	} = props;
	const placeholder = field?.placeholder ?? "";
	const [showPassword, setShowPassword] = useState(false);
	const changePasswordVisibility = () => {
		setShowPassword((prev) => !prev);
	};

	switch (fieldType) {
		case FormFieldType.INPUT:
			return (
				<>
					{IconSrc && (
						<span className="ml-3 mr-1.5 block ">
							<CustomIcon icon={IconSrc} className="w-[19px] h-fit" />
						</span>
					)}
					<Input
						name={name}
						{...field}
						{...(field?.type === "password" && {
							type: showPassword ? "text" : "password",
						})}
						value={field?.value as string}
						onChange={onChange}
						onBlur={onBlur}
						className={cn("i-reset", IconSrc && "pl-1.5", inputStyles)}
					/>

					{field?.type === "password" && (
						<span
							className="icon absolute right-3  z-10"
							onClick={changePasswordVisibility}
						>
							{showPassword ? (
								<Eye className="size-5 text-gray-500" />
							) : (
								<EyeOff className="size-5 text-gray-500" />
							)}
						</span>
					)}
				</>
			);

		case FormFieldType.TEXTAREA:
			return (
				<Textarea
					placeholder={placeholder}
					name={name}
					{...field}
					value={field?.value as string}
					onChange={onChange}
					onBlur={onBlur}
					className="bg-background-200 resize-none border-none"
				/>
			);

		case FormFieldType.SELECT:
			return (
				<Select
					onValueChange={onChange}
					value={field?.value as string}
					defaultValue={field?.value as string}
				>
					<SelectTrigger className={cn("!border-none", containerStyles)}>
						<SelectValue
							placeholder={
								<span className="text-foreground-100 text-sm">
									{placeholder || "Select"}
								</span>
							}
						/>
					</SelectTrigger>
					<SelectContent className={cn("", selectContainerStyles)}>
						{props.children
							? props.children
							: selectList?.map((item, index) => (
									<SelectItem
										key={index}
										value={item?.value}
										className="shad-select-item"
									>
										{item?.label}
									</SelectItem>
							  ))}

						{selectList?.length === 0 && (
							<SelectItem disabled={true} value="no-option" className="w-full">
								No option
							</SelectItem>
						)}
					</SelectContent>
				</Select>
			);

		case FormFieldType.CHECKBOX:
			return (
				<div className="row-flex-start gap-2.5">
					<Checkbox
						id={name}
						name={name}
						checked={field?.value}
						onCheckedChange={(checked: any) => onChange(checked)}
					/>
					<Label
						htmlFor={name}
						className="mt-0.5 cursor-pointer leading-4 text-grey"
					>
						{label}
					</Label>
				</div>
			);

		case FormFieldType.SKELETON:
			return props.renderSkeleton ? props.renderSkeleton(field) : null;

		default:
			return null;
	}
};

const CustomFormField = (props: CustomProps) => {
	const {
		name,
		label,
		labelStyles,
		errors,
		touched,
		containerStyles,
		errorStyles,
		fieldType,
	} = props;

	const result = (
		<>
			{label && (
				<Label className={cn("ml-px tracking-tight pb-1", labelStyles)}>
					{label}
				</Label>
			)}

			{fieldType !== FormFieldType.SKELETON ? (
				<div
					className={cn(
						"row-flex-start relative w-full gap-0.5 overflow-hidden rounded-md border border-input bg-background shadow-sm",
						containerStyles,
						errors?.[name] && touched?.[name] && "border-red-400"
					)}
				>
					<RenderInput props={props} />
				</div>
			) : (
				<RenderInput props={props} />
			)}
		</>
	);

	return (
		<div
			className={cn(
				"group w-full",
				errors?.[name] && touched?.[name] ? "is-error flex-column gap-1" : ""
			)}
		>
			{result}

			<p
				className={cn(
					"mt-0.5 ml-0.5 transition-sm hidden text-xs font-semibold text-red-500 group-[.is-error]:block group-[.is-error]:animate-in",
					errorStyles
				)}
			>
				{errors?.[name] as string}
			</p>
		</div>
	);
};
export default CustomFormField;
