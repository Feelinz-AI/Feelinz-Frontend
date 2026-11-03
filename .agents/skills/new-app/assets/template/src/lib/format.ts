import { format, isToday, isYesterday } from "date-fns";

export const formatNumber = (value: string | number) => {
	return Number(value || 0).toLocaleString();
};

export const formatAmount = (value: number): string => {
	const numberPrice = Number(value);
	if (isNaN(numberPrice)) return "0";

	const formatter = new Intl.NumberFormat("en", {
		notation: "compact",
		compactDisplay: "short",
		maximumFractionDigits: 1,
		maximumSignificantDigits: 4,
	});

	return formatter.format(value);
};

export function formatPrice(price: any): string {
	const numberPrice = parseFloat(price);
	if (isNaN(numberPrice)) return "$0.00";
	return numberPrice.toLocaleString("en-US", {
		style: "currency",
		currency: "USD",
		minimumFractionDigits: 2,
		maximumFractionDigits: 2,
	});
}

export function formatCurrency(price: number, currency = "USD"): string {
	const numberPrice = Number(price);
	if (isNaN(numberPrice)) return "$0.00";
	return new Intl.NumberFormat("en-US", {
		style: "currency",
		currency,
		minimumFractionDigits: 2,
		maximumFractionDigits: 2,
	}).format(numberPrice);
}

export const capitalizeString = (str: string) =>
	!str ? "" : str.charAt(0).toUpperCase() + str.slice(1);

export const formatTime = (dateStr?: string | null): string => {
	if (!dateStr || isNaN(new Date(dateStr).getTime())) return "";
	return format(new Date(dateStr), "hh:mm a");
};

export const formatDate = (
	dateStr?: string | number | null,
	formatString?: string,
): string => {
	if (!dateStr || isNaN(new Date(dateStr).getTime())) return "";
	return format(new Date(dateStr), formatString ?? "MMM dd, yyyy");
};

export const formatDateTime = (dateStr?: string | null): string => {
	if (!dateStr || isNaN(new Date(dateStr).getTime())) return "";
	return format(new Date(dateStr), "MMM dd, yyyy hh:mm a");
};

export const formatRelativeTime = (
	dateStr?: string | number | null,
): string => {
	if (!dateStr || isNaN(new Date(dateStr).getTime())) return "Unknown";
	const now = new Date();
	const date = new Date(dateStr);
	const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

	if (diffInSeconds < 60) return "just now";
	const diffInMinutes = Math.floor(diffInSeconds / 60);
	if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
	const diffInHours = Math.floor(diffInMinutes / 60);
	if (diffInHours < 24) return `${diffInHours}h ago`;
	const diffInDays = Math.floor(diffInHours / 24);
	if (diffInDays < 30) return `${diffInDays}d ago`;
	const diffInMonths = Math.floor(diffInDays / 30);
	if (diffInMonths < 12) return `${diffInMonths}mo ago`;
	const diffInYears = Math.floor(diffInDays / 365);
	return `${diffInYears}y ago`;
};

export const getDateGroup = (dateInput: string | Date, showTime?: boolean) => {
	const date = dateInput instanceof Date ? dateInput : new Date(dateInput);
	const time = showTime ? `, at ${format(date, "hh:mm a")}` : "";

	if (isToday(date)) return `Today${time}`;
	if (isYesterday(date)) return `Yesterday${time}`;
	return `${format(date, "dd-MM-yyyy")}${time}`;
};

export function formatText(
	text: string | undefined,
	type: "titleCase" | "replaceUnderscoreWithSpace" = "replaceUnderscoreWithSpace",
) {
	if (!text || Array.isArray(text)) return "";
	let result = text.replaceAll(/_/g, " ")?.trim();
	if (type === "replaceUnderscoreWithSpace") return result;

	result = result.replace(/([A-Z])/g, " $1").trim();
	return result
		.split(" ")
		.map((word) => word.charAt(0).toUpperCase() + word.slice(1))
		.join(" ");
}

export const formatBaseUrl = (url: string) => {
	const cleanBaseUrl = url.replace(/\/api\/v1\/?$/, "");
	const trimmed = cleanBaseUrl.replace(/\/+$/, "");
	return trimmed.endsWith("/api/v1") ? trimmed.slice(0, -7) : trimmed;
};

export const splitName = (fullName: string = "") => {
	if (!fullName || typeof fullName !== "string")
		return { firstName: "", lastName: "" };
	const parts = fullName.trim().split(" ");
	return {
		firstName: parts[0] || "",
		lastName: parts.slice(1).join(" ") || "",
	};
};

export const getInitials = (
	data?: {
		firstName?: string | null;
		lastName?: string | null;
		name?: string | null;
		fullName?: string | null;
	},
	fallback?: string,
): string => {
	if (!data) return fallback || "UN";
	if (data.firstName && data.lastName) {
		return `${data.firstName[0]}${data.lastName[0]}`.toUpperCase();
	}
	if (data.name) {
		const parts = data.name.trim().split(" ");
		if (parts.length >= 2) {
			return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
		}
		return data.name.slice(0, 2).toUpperCase();
	}
	if (data.fullName) return `${data.fullName[0]}`.toUpperCase();

	return (data.firstName || data.lastName || fallback || "UN")
		.slice(0, 2)
		.toUpperCase();
};

export const getFullName = (
	individual?: {
		firstName?: string | null;
		middleName?: string | null;
		lastName?: string | null;
		name?: string | null;
		fullName?: string | null;
	},
	fallback?: string,
): string => {
	if (!individual) return fallback || "";
	if (individual.fullName) return individual.fullName;
	if (individual.name) return individual.name;
	const parts = [
		individual.firstName,
		individual.middleName,
		individual.lastName,
	].filter(Boolean);
	return parts.join(" ") || fallback || "Unknown";
};
