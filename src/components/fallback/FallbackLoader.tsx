import { cn } from "@/lib/utils";
import { ReactNode } from "react";
import { Loader2 } from "lucide-react";

type LoaderProps = {
	loading?: boolean;
	label?: string;
	spinner?: ReactNode;
	containerStyles?: string;
};

const FallbackLoader = ({
	loading = true,
	label,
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
	className,
	isLoading,
}: {
	className?: string;
	isLoading?: boolean;
}) => {
	if (isLoading === false) return null;
	return <Loader2 className={cn("size-4 animate-spin", className)} />;
};
