import { clsx, type ClassValue } from "clsx";
import { AlertCircle, X } from "lucide-react";
import { toast } from "sonner";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
	return twMerge(clsx(inputs));
}

type ToastType = "success" | "info" | "error" | "warning" | "loading";

export function showToast(
	type: ToastType,
	data: { message: string; desc?: string } | string,
	options?: Parameters<typeof toast.success>[1],
) {
	const message = typeof data === "object" ? data?.message : data;
	const desc = typeof data === "object" ? data?.desc : "";

	toast[type](
		<div className="flex-row-center rounded-full">
			<div className="flex flex-col w-full overflow-hidden pl-1">
				<p className="font-medium wrap-break-word text-[13px] line-clamp-4">
					{message}
				</p>
				{desc && <p className="text-sm">{desc}</p>}
			</div>
		</div>,
		{
			className: `sonner-toast sonner-toast-${type}`,
			...options,
			duration: options?.duration || 3000,
		},
	);
}

export const ErrorToast = ({
	message,
	errors,
	toast: t,
}: {
	message: string;
	errors: string[];
	toast: string | number;
}) => {
	const displayMessage =
		typeof message === "string" ? message : "An error occurred";
	const displayErrors = Array.isArray(errors)
		? errors.filter((error) => {
				const trimmedError = error.trim();
				return typeof error === "string" && trimmedError !== "null";
			})
		: [];

	return (
		<div className="flex items-center gap-2.5 py-2.5 px-3 rounded-lg bg-background border border-border max-h-[120px] overflow-y-auto">
			<span className="shrink-0 size-5 rounded-full bg-red-600 flex-row-center text-white cursor-pointer">
				<X size={16} onClick={() => toast.dismiss(t)} />
			</span>
			<div className="flex-1">
				<p className="font-medium text-sm leading-normal line-clamp-1">
					{displayMessage}
				</p>
				{displayErrors.length > 0 && (
					<ul className="list-disc list-inside mt-2 ml-2 leading-normal">
						{displayErrors.map((error, index) => (
							<li key={index} className="text-xs">
								{error}
							</li>
						))}
					</ul>
				)}
			</div>
		</div>
	);
};

export const showDetailedErrorToast = (
	message: unknown,
	errors?: unknown[],
	options?: Parameters<typeof toast.error>[1],
) => {
	const safeMessage =
		typeof message === "string" ? message : "An error occurred";
	const safeErrors = Array.isArray(errors)
		? errors
				.map((error) =>
					typeof error === "string"
						? error
						: typeof error === "object" && error !== null
							? (error as any)?.message || String(error)
							: "Unknown error",
				)
				.filter((error) => error.trim() !== "")
		: [];

	const id = options?.id || (typeof message === "string" ? message : undefined);

	toast.custom(
		(t) => <ErrorToast message={safeMessage} errors={safeErrors} toast={t} />,
		{
			className: `sonner-toast sonner-toast-error`,
			id,
			position: "top-right",
			...options,
		},
	);
};

export const SessionErrorToast = () => {
	return toast.custom(
		(t) => (
			<div className="flex items-center gap-2 bg-background p-3 rounded-xl border border-border">
				<AlertCircle
					size={20}
					className="size-5 text-red-500 self-start cursor-pointer shrink-0"
					onClick={() => toast.dismiss(t)}
				/>
				<div className="flex flex-col gap-0.5">
					<h4 className="font-medium leading-normal line-clamp-1 text-foreground">
						Session Expired
					</h4>
					<span className="text-sm text-gray-500">Please log in again</span>
				</div>
			</div>
		),
		{
			duration: 5000,
			position: "top-right",
		},
	);
};
