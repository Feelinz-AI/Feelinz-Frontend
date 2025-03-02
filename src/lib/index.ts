export const truncateText = (str: string, length: number = 131): string => {
	return str.length > length ? `${str.substring(0, length - 2)}...` : str;
};

export const convertFileToUrl = (file: File) => URL.createObjectURL(file);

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
