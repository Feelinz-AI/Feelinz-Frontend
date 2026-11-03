import { isAxiosError } from "axios";

export const handleApiError = (error: unknown): string => {
	if (isAxiosError(error)) {
		const response = error.response;

		if (response) {
			const { status, data } = response;

			switch (status) {
				case 400:
					return (
						data?.error?.message ||
						(typeof data?.error === "string" ? data.error : JSON.stringify(data?.error)) ||
						data?.message ||
						"Bad Request"
					);
				case 401:
					return data?.message || "Unauthorized access. Please login.";
				case 403:
					return data?.message || "Forbidden resource. Access Denied.";
				case 404:
					return data?.message || "Resource not found.";
				case 409:
					return data?.message || "A duplicate resource already exists.";
				case 422:
					return (
						(typeof data === "object" ? JSON.stringify(data) : data) ||
						"Validation error occurred."
					);
				default:
					return data?.message || (typeof data === "string" ? data : "An unexpected error occurred");
			}
		}

		return error.message || "Network error or server did not respond";
	}

	if (error instanceof Error) {
		return error.message;
	}

	return "An unknown error occurred";
};

export const buildQueryString = (
	params: Record<string, any>,
	buildAs: "string" | "object" = "object",
): string | Record<string, any> => {
	const searchParams = new URLSearchParams();
	const obj: Record<string, any> = {};

	Object.entries(params).forEach(([key, value]) => {
		if (value !== undefined && value !== null && value !== "") {
			if (buildAs === "string") searchParams.append(key, value.toString());
			else obj[key] = value;
		}
	});

	return buildAs === "string" ? searchParams.toString() : obj;
};
