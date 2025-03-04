import CustomButton from "@/components/reuseables/CustomButton";
import { cn } from "@/lib/utils";

type Props = {
	handleSubmit: () => void;
	handleClose: () => void;
	containerStyles?: string;
	loading?: boolean;
	actionText?: string;
	cancelText?: string;
};

function CustomSubmit({
	handleClose,
	handleSubmit,
	containerStyles,
	loading,
	actionText = "Continue",
	cancelText = "Discard",
}: Props) {
	return (
		<div
			className={cn(
				"w-full flex-column min-[500px]:grid grid-cols-[1fr_1fr] gap-x-3 gap-y-2 mt-8",
				containerStyles
			)}
		>
			<CustomButton
				title={actionText}
				disabled={loading}
				type="submit"
				onClick={handleSubmit}
				className="flex-1 max-[500px]:order-1 w-full"
			/>

			<CustomButton
				title={cancelText}
				disabled={loading}
				type="button"
				variant="outline"
				onClick={handleClose}
				className="flex-1 max-[500px]:order-2 w-full text-foreground-100"
			/>
		</div>
	);
}

export default CustomSubmit;
