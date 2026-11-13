import * as React from "react";
import { format, getMonth, getYear, isValid, setMonth, setYear } from "date-fns";
import { Calendar as CalendarIcon } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "@/components/ui/popover";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";

interface DatePickerProps {
	value: Date | null;
	onChange: (date: Date) => void;
	startYear?: number;
	endYear?: number;
	placeholder?: string;
}
const toValidDate = (d: Date | null | undefined): Date | null =>
	d && isValid(d) ? d : null;

export function DatePicker({
	value,
	onChange,
	startYear = getYear(new Date()) - 100,
	endYear = getYear(new Date()),
	placeholder = "Select date",
}: DatePickerProps) {
	const [date, setDate] = React.useState<Date | null>(() => toValidDate(value));

	React.useEffect(() => {
		setDate(toValidDate(value));
	}, [value]);

	const months = [
		"January",
		"February",
		"March",
		"April",
		"May",
		"June",
		"July",
		"August",
		"September",
		"October",
		"November",
		"December",
	];
	const years = Array.from(
		{ length: endYear - startYear + 1 },
		(_, i) => startYear + i,
	);

	const displayDate = toValidDate(date) || new Date();

	const handleMonthChange = (month: string) => {
		const newDate = setMonth(displayDate, months.indexOf(month));
		if (isValid(newDate)) {
			setDate(newDate);
			onChange(newDate);
		}
	};

	const handleYearChange = (year: string) => {
		const newDate = setYear(displayDate, parseInt(year));
		if (isValid(newDate)) {
			setDate(newDate);
			onChange(newDate);
		}
	};

	const handleSelect = (selectedDate: Date | undefined) => {
		if (selectedDate && isValid(selectedDate)) {
			setDate(selectedDate);
			onChange(selectedDate);
		}
	};

	return (
		<Popover>
			<PopoverTrigger asChild>
				<button
					type="button"
					className="select-trigger row-flex-btwn w-full gap-4 text-left font-normal cursor-pointer"
				>
					{date && isValid(date) ? (
						<span>{format(date, "PPP")}</span>
					) : (
						<span className="mt-0.5 text-placeholder font-light">
							{placeholder}
						</span>
					)}
					<CalendarIcon className="mr-0.5 size-5 text-placeholder shrink-0" />
				</button>
			</PopoverTrigger>
			<PopoverContent
				align="start"
				className="w-[var(--radix-popover-trigger-width)] max-sm:w-[var(--radix-popover-trigger-width)] p-2 z-[999]"
			>
				<div className="row-flex-btwn gap-2 pb-2 w-full">
					<Select
						onValueChange={handleMonthChange}
						value={months[getMonth(displayDate)]}
					>
						<SelectTrigger className="flex-1 w-full">
							<SelectValue placeholder="Month" />
						</SelectTrigger>
						<SelectContent>
							{months.map((month) => (
								<SelectItem key={month} value={month}>
									{month}
								</SelectItem>
							))}
						</SelectContent>
					</Select>
					<Select
						onValueChange={handleYearChange}
						value={getYear(displayDate).toString()}
					>
						<SelectTrigger className="flex-1 w-full">
							<SelectValue placeholder="Year" />
						</SelectTrigger>
						<SelectContent>
							{years.map((year) => (
								<SelectItem key={year} value={year.toString()}>
									{year}
								</SelectItem>
							))}
						</SelectContent>
					</Select>
				</div>

				<Calendar
					mode="single"
					selected={toValidDate(date) || undefined}
					onSelect={handleSelect}
					initialFocus
					month={displayDate}
					onMonthChange={(newMonth) => {
						if (date && isValid(newMonth)) {
							setDate(newMonth);
							onChange(newMonth);
						}
					}}
					className="w-full p-0"
				/>
			</PopoverContent>
		</Popover>
	);
}
