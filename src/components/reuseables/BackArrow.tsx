import { ArrowBack } from "@/constants/icons";
import { useNavigate } from "react-router-dom";
import { ReactNode } from "react";
import CustomIcon from "./CustomIcon";
import { ButtonProps } from "../ui/button";

function BackArrow({
	icon = ArrowBack,
	onHandleGoBack,
	showLabel,
	children,
	disabled,
}: {
	icon?: any;
	showLabel?: boolean;
	children?: ReactNode;
	onHandleGoBack?: (() => void) | null;
} & Partial<ButtonProps>) {
	const navigate = useNavigate();

	return (
		<button
			disabled={disabled}
			onClick={() => (onHandleGoBack ? onHandleGoBack() : navigate(-1))}
		>
			{children ? (
				children
			) : (
				<>
					<CustomIcon
						icon={icon}
						iconBgVariant={"show-bg"}
						className="size-5"
						containerClassName="bg-background shadow-blur"
					/>

					{showLabel && (
						<p className="mt-0.5 text-sm font-medium capitalize transition">
							Back
						</p>
					)}
				</>
			)}
		</button>
	);
}

export default BackArrow;
