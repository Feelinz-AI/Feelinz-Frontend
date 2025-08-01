import Hashids from "hashids";

export const truncateText = (str: string, length: number = 140): string => {
	return str.length > length ? `${str.substring(0, length - 2)}...` : str;
};

export const convertFileToUrl = (file: File) => URL.createObjectURL(file);

export function calculateAge(dob: string): string {
	if (!dob) return "";
	const birthDate = new Date(dob);
	const age = new Date().getFullYear() - birthDate.getFullYear();
	return age.toString();
}

export const wait = (ms: number) => {
	return new Promise((resolve) => {
		setTimeout(resolve, ms);
	});
};

export function replaceSpaceWithUnderscore(text: string) {
	if (!text) return "";
	return (
		text
			// Convert to lowercase
			.toLowerCase()
			// Replace spaces, slashes, and special characters with hyphens
			.replace(/[\s/&+,()]+/g, "-")
			// Replace multiple consecutive hyphens with a single hyphen
			.replace(/-+/g, "-")
			// Remove any non-alphanumeric characters except hyphens
			.replace(/[^a-z0-9-]/g, "")
			// Remove hyphens from start and end
			.replace(/^-+|-+$/g, "")
	);
}

const SECRET_SALT = import.meta.env.VITE_HASH_SECRET_SALT;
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

export const getMimeType = (url: string): string => {
	const extension = url.split(".").pop()?.toLowerCase();
	switch (extension) {
		case "png":
			return "image/png";
		case "jpg":
		case "jpeg":
			return "image/jpeg";
		case "gif":
			return "image/gif";
		default:
			return "image/jpeg"; // Default fallback
	}
};

// Function to calculate time left in hours or minutes
export const calculateTimeLeft = (
	createdAt: string | null,
	expiresAt: string | null
): { hours: number; minutes: number; unit: "hours" | "minutes" | null } => {
	if (!createdAt || !expiresAt) {
		return { hours: 0, minutes: 0, unit: null };
	}

	const createdDate = new Date(createdAt);
	const expiresDate = new Date(expiresAt);

	if (isNaN(createdDate.getTime()) || isNaN(expiresDate.getTime())) {
		return { hours: 0, minutes: 0, unit: null };
	}

	const now = Date.now(); // Current time in milliseconds
	const totalDurationMs = expiresDate.getTime() - createdDate.getTime(); // Total chat validity duration
	const elapsedTimeMs = now - createdDate.getTime(); // Time elapsed since creation
	const timeLeftMs = totalDurationMs - elapsedTimeMs; // Remaining time

	if (timeLeftMs <= 0) {
		return { hours: 0, minutes: 0, unit: null };
	}

	const hoursLeft = Math.floor(timeLeftMs / (1000 * 60 * 60)); // Convert to hours
	const minutesLeft = Math.round((timeLeftMs % (1000 * 60 * 60)) / (1000 * 60));

	if (hoursLeft >= 1) {
		return { hours: hoursLeft, minutes: minutesLeft, unit: "hours" };
	}

	return { hours: 0, minutes: minutesLeft, unit: "minutes" };
};
