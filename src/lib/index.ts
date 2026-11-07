import Hashids from "hashids";
import { location_preference } from "@/constants/data";

export const truncateText = (str: string, length: number = 140): string => {
	if (!str || str.length <= length) return str || "";
	const sliced = str.slice(0, length);
	const lastSpace = sliced.lastIndexOf(" ");
	const trimmed = lastSpace > 0 ? sliced.slice(0, lastSpace) : sliced;
	return `${trimmed.replace(/[,.;:!?\s]+$/, "")}...`;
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
	} catch (err: any) {
		console.error("Error encoding ID:", id, err);
		return "";
	}
};

// Decode offering ID
export const decodeId = (hashedId: string) => {
	try {
		const decoded = hashids.decode(hashedId);
		return decoded.length ? (decoded[0] as any) : null; // Return null if invalid
	} catch {}
};

// utils/encryption.ts
const SECRET_KEY = import.meta.env.VITE_ENCRYPTION_KEY; // Must be 16, 24, or 32 chars
async function getKey() {
	const enc = new TextEncoder().encode(SECRET_KEY);
	return crypto.subtle.importKey("raw", enc, { name: "AES-GCM" }, false, [
		"encrypt",
		"decrypt",
	]);
}

export async function encryptObject(obj: object) {
	const iv = crypto.getRandomValues(new Uint8Array(12)); // Initialization vector
	const key = await getKey();
	const encoded = new TextEncoder().encode(JSON.stringify(obj));

	const cipherBuffer = await crypto.subtle.encrypt(
		{ name: "AES-GCM", iv },
		key,
		encoded,
	);

	// Combine IV + ciphertext in Base64
	const combined = new Uint8Array(iv.length + cipherBuffer.byteLength);
	combined.set(iv);
	combined.set(new Uint8Array(cipherBuffer), iv.length);

	return btoa(String.fromCharCode(...combined));
}

export async function decryptObject(encryptedBase64: string) {
	if (!encryptedBase64) return {};
	const combined = Uint8Array.from(atob(encryptedBase64), (c) =>
		c.charCodeAt(0),
	);
	const iv = combined.slice(0, 12);
	const data = combined.slice(12);

	const key = await getKey();
	const decryptedBuffer = await crypto.subtle.decrypt(
		{ name: "AES-GCM", iv },
		key,
		data,
	);

	const decoded = new TextDecoder().decode(decryptedBuffer);
	return JSON.parse(decoded);
}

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
	expiresAt: string | null,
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

export interface LocationSourceLike {
	location?: string | null;
	city?: string | null;
	state?: string | null;
}

export type LocationInput = string | LocationSourceLike | null | undefined;

export function resolveLocationOption(source?: LocationInput) {
	if (!source) return null;
	const raw =
		typeof source === "string"
			? source
			: source.location || source.city || source.state || "";
	const trimmed = raw.trim();
	if (!trimmed) return null;

	const normalized = trimmed.toLowerCase();
	return (
		location_preference.find(
			(loc) =>
				loc.value.toLowerCase() === normalized ||
				loc.label.toLowerCase() === normalized ||
				normalized.includes(loc.value.toLowerCase()) ||
				normalized.includes(loc.label.toLowerCase()),
		) || null
	);
}

export function formatLocation(
	source?: LocationInput,
	fallback: string = "N/A",
): string {
	if (!source) return fallback;
	const raw =
		typeof source === "string"
			? source
			: source.location || source.city || source.state || "";
	const matched = resolveLocationOption(source);
	return matched?.label || raw || fallback;
}

export function getLocationValue(
	source?: LocationInput,
	fallback: string = "",
): string {
	if (!source) return fallback;
	const raw =
		typeof source === "string"
			? source
			: source.location || source.city || source.state || "";
	const matched = resolveLocationOption(source);
	return matched?.value || raw || fallback;
}

export const getFullName = <
	T extends
		| {
				first_name?: string | null;
				last_name?: string | null;
				name?: string | null;
				full_name?: string | null;
		  }
		| null
		| undefined,
>(
	individual?: T,
	fallback?: string,
): string => {
	if (!individual) return fallback || "";
	if (individual.full_name) return individual.full_name;
	if (individual.name) return individual.name;
	const parts = [individual.first_name, individual.last_name].filter(Boolean);
	return parts.join(" ") || fallback || "Unknown";
};

export function formatRemainingChatCountdown(expiresAt: string | null) {
	if (!expiresAt) return "Expired";
	const diffMs = new Date(expiresAt).getTime() - Date.now();
	if (diffMs <= 0) return "Expired";
	const hours = Math.floor(diffMs / (1000 * 60 * 60));
	const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
	const seconds = Math.floor((diffMs % (1000 * 60)) / 1000);
	const pad = (n: number) => n.toString().padStart(2, "0");
	return `${pad(hours)}:${pad(minutes)}:${pad(seconds)} remaining`;
}
