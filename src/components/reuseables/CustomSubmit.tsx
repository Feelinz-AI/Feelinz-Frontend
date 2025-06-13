import CustomButton from "@/components/reuseables/CustomButton";
import { cn } from "@/lib/utils";

type Props = {
	handleSubmit: () => void;
	handleClose: () => void;
	containerStyles?: string;
	isLoading?: boolean;
	actionText?: string;
	cancelText?: string;
};

function CustomSubmit({
	handleClose,
	handleSubmit,
	containerStyles,
	isLoading,
	actionText = "Continue",
	cancelText = "Discard",
}: Props) {
	return (
		<div
			className={cn(
				"gap-x-3 gap-y-2 mt-8",
				containerStyles,
				!handleClose
					? "row-flex w-4/5 mx-auto"
					: "w-full flex flex-col-reverse min-[500px]:grid grid-cols-[1fr_1fr] "
			)}
		>
			{handleClose && (
				<CustomButton
					title={cancelText}
					disabled={isLoading}
					type="button"
					variant="outline"
					onClick={handleClose}
					className="flex-1 max-[500px]:order-2 w-full text-foreground-100"
				/>
			)}

			<CustomButton
				title={actionText}
				disabled={isLoading}
				isLoading={isLoading}
				type="submit"
				onClick={handleSubmit}
				className="flex-1 max-[500px]:order-1 w-full"
			/>
		</div>
	);
}

export default CustomSubmit;
