import { cn } from "@/lib/utils";
import { CSSProperties, ReactNode } from "react";
import { Loader2 } from "lucide-react";
import ClipLoader from "react-spinners/ClipLoader";

const override: CSSProperties = {
	display: "block",
};

type LoaderProps = {
	loading?: boolean;
	label?: string;
	spinner?: ReactNode;
	containerStyles?: string;
};

const FallbackLoader = ({
	loading = true,
	label,
	spinner,
	containerStyles,
}: LoaderProps) => {
	if (!loading) return null;

	return (
		// <div
		// 	className={cn(
		// 		"pointer-events-auto absolute inset-0 grid w-full select-none place-items-center",
		// 		containerStyles,
		// 	)}
		// 	style={{ zIndex: 99 }}
		// >
		// 	<div className="row-flex-start gap-2">
		// 	{spinner ? (
		// 			spinner
		// 		) : (
		// 			<ClipLoader
		// 				color={"var(--foreground)"}
		// 				loading={loading}
		// 				cssOverride={override}
		// 				size={20}
		// 				aria-label="Loading"
		// 				data-testid="loader"
		// 			/>
		// 		)}
		// 	</div>

		// </div>
		<div className="h-full flex flex-col items-center justify-center p-4">
			<Loader2 className={cn("size-5 animate-spin", containerStyles)} />
			{label && (
				<p className="mt-2 text-xs text-center font-medium">{label}...</p>
			)}
		</div>
	);
};

export default FallbackLoader;

export const BtnLoader = ({
	color,
	isLoading,
}: {
	color?: string;
	isLoading: boolean;
}) => {
	return (
		<ClipLoader
			loading={isLoading}
			size={18}
			color={color || "red"}
			cssOverride={override}
			aria-label="Loading"
			data-testid="loader"
			className="row-flex mr-1.5 text-secondary"
		/>
	);
};
