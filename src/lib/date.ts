import dayjs from "dayjs";
import customParseFormat from "dayjs/plugin/customParseFormat";

dayjs.extend(customParseFormat);

const DOB_FORMATS = ["DD-MM-YYYY", "YYYY-MM-DD"];

export function parseDob(value?: string | null): dayjs.Dayjs | null {
	if (!value) return null;
	const parsed = dayjs(value, DOB_FORMATS, true);
	return parsed.isValid() ? parsed : null;
}

