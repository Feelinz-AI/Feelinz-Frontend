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
