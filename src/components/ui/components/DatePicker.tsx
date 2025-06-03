"use client";

import * as React from "react";
import { format, getMonth, getYear, setMonth, setYear } from "date-fns";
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
}
export function DatePicker({
	value,
	onChange,
	startYear = getYear(new Date()) - 100,
	endYear = getYear(new Date()),
}: DatePickerProps) {
	const [date, setDate] = React.useState<Date>(value || new Date());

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
		(_, i) => startYear + i
	);

	React.useEffect(() => {
		if (date) {
			onChange(date);
		}
	}, [date]);

	const handleMonthChange = (month: string) => {
		const newDate = setMonth(date, months.indexOf(month));
		setDate(newDate);
	};

	const handleYearChange = (year: string) => {
		const newDate = setYear(date, parseInt(year));
		setDate(newDate);
	};

	const handleSelect = (selectedDate: Date | undefined) => {
		if (selectedDate) {
			setDate(selectedDate);
		}
	};

	return (
		<Popover>
			<PopoverTrigger asChild className="select-trigger">
				<div className="row-flex-btwn w-full gap-4">
					{date ? (
						format(date, "PPP")
					) : (
						<span className="mt-0.5 text-placeholder font-light">
							DD/MM/YYYY
						</span>
					)}
					<CalendarIcon className="mr-0.5 size-5 text-placeholder" />
				</div>
			</PopoverTrigger>
			<PopoverContent className="w-auto p-0 z-[999]">
				<div className="row-flex-btwn gap-2 p-2">
					<Select
						onValueChange={handleMonthChange}
						value={months[getMonth(date)]}
					>
						<SelectTrigger className="w-[110px]">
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
						value={getYear(date).toString()}
					>
						<SelectTrigger className="w-[110px]">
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
					selected={date}
					onSelect={handleSelect}
					initialFocus
					month={date}
					onMonthChange={setDate}
				/>
			</PopoverContent>
		</Popover>
	);
}
