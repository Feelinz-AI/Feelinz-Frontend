import {
	AlertTriangle,
	CheckCircle,
	Info,
	XCircle,
	Loader,
} from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { toast } from "sonner";
import { twMerge } from "tailwind-merge";
import { extractErrorMessage } from "./errorUtils";

export function cn(...inputs: ClassValue[]) {
	return twMerge(clsx(inputs));
}

type ToastType = "success" | "info" | "error" | "warning" | "loading";

const getIcon = (type: ToastType) => {
	switch (type) {
		case "success":
			return CheckCircle;
		case "info":
			return Info;
		case "error":
			return XCircle;
		case "warning":
			return AlertTriangle;
		default:
			return Info;
	}
};

const getColor = (type: ToastType) => {
	switch (type) {
		case "success":
			return "text-yellow-500";
		case "loading":
			return "text-yellow-500";
		case "info":
			return "text-blue-500";
		case "error":
			return "text-red-500";
		case "warning":
			return "text-yellow-500";
		default:
			return "text-gray-500";
	}
};

export function showToast(type: ToastType, message: string, desc?: string) {
	const Icon = getIcon(type);
	const color = getColor(type);

	toast[type](
		<div className="grid grid-cols-[max-content_1fr] items-center gap-2">
			{type === "loading" ? (
				<Loader className={`animate-spin size-5 lg:size-6 self- ${color}`} />
			) : (
				<Icon className={`size-5 lg:size-6 self-start ${color}`} />
			)}

			<div className="flex-column">
				<h3 className="font-semibold leading-5 capitalize text-base">
					{message}
				</h3>
				{desc && <p className="text-sm">{desc}</p>}
			</div>
		</div>,
		{
			className: `sonner-toast sonner-toast-${type}`, // Add type-specific class
		},
	);
}

export const handleApiError = (error: any) => {
	const message = extractErrorMessage(error, error?.message);

	console.error(`API Error - ${message}:`, error);
	if (error.response) {
		// Server returned a response not in the 200 range
		console.error("Error Response data:", error.response.data);
		console.error("Response status:", error.response.status);
		throw error.response.data;
	} else if (error.request) {
		const errorObject = {
			message: error.request.responseText,
		};
		console.error("Request data:", error.request);
		throw errorObject;
	} else {
		// No response from server - 404
		console.error("Error message:", error.message);
		throw error;
	}
};
