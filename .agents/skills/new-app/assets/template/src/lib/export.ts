import { ColumnDef } from "@tanstack/react-table";
import { showToast } from "./utils";

export function exportTableToCSV<T extends object>(
	data: T[],
	columns: { header: string; accessorKey: keyof T }[],
	filename = "export.csv",
) {
	if (!data || data.length === 0 || !columns || columns.length === 0) {
		showToast("info", "No data to export");
		return;
	}

	const headers = columns.map((col) => col.header);
	const rows = data.map((row) =>
		columns.map((col) => {
			const value = row[col.accessorKey];
			let formattedValue = "";
			if (value !== undefined && value !== null) {
				if (Array.isArray(value)) {
					formattedValue = value.map((v) => String(v)).join(", ");
				} else if (typeof value === "object") {
					formattedValue = JSON.stringify(value);
				} else {
					formattedValue = String(value);
				}
			}
			return `"${formattedValue.replaceAll('"', '""')}"`;
		}),
	);

	const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
	const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
	const url = URL.createObjectURL(blob);
	const link = document.createElement("a");
	link.href = url;
	link.setAttribute("download", filename);
	document.body.appendChild(link);
	link.click();
	document.body.removeChild(link);
}
