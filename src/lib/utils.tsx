import { Alert } from "@/constants/icons";
import { clsx, type ClassValue } from "clsx";
import { toast } from "sonner";
import { twMerge } from "tailwind-merge";
import Hashids from "hashids";

export function cn(...inputs: ClassValue[]) {
	return twMerge(clsx(inputs));
}

export function toastError(message: string, desc?: string) {
	return toast.error(
		<div className="row-flex-start gap-2">
			<Alert className="size-5 text-red-500 self-start" />
			<div className="flex-column gap-0.5">
				<h3>{message}</h3>
				<p className="">{desc}</p>
			</div>
		</div>
	);
}

export function toastSuccess(message: string, desc?: string) {
	return toast.success(
		<div className="row-flex-start gap-2">
			<Alert className="size-5 text-green-500 self-start" />
			<div className="flex-column gap-0.5">
				<h3 className="">{message}</h3>
				<p className="">{desc}</p>
			</div>
		</div>
	);
}

export const handleApiError = (error: any, message?: string) => {
	console.error(`API Error - ${message}:`, error);
	if (error.response) {
		// Server returned a responnse not in the 200 range
		console.error("Error Response data:", error.response.data);
		console.error("Response status:", error.response.status);
	} else if (error.request) {
		console.error("Request data:", error.request);
	} else {
		// No response from server - 404
		console.error("Error message:", error.message);
	}
	throw error;
};

const SECRET_SALT = import.meta.env.VITE_HASH_SECRET_SALT || "feelingz";
const hashids = new Hashids(SECRET_SALT, 8); // Minimum length of hash
// Encode offering ID
export const encodeId = (id: number) => {
	try {
		return hashids.encode(id);
	} catch {
		return "";
	}
};

// Decode offering ID
export const decodeId = (hashedId: string) => {
	try {
		const decoded = hashids.decode(hashedId);
		return decoded.length ? decoded[0] : null; // Return null if invalid
	} catch {}
};
