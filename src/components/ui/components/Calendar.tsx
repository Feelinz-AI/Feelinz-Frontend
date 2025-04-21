import * as React from "react";
import { format } from "date-fns";
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "@/components/ui/popover";
import { CalendarIcon } from "@/constants/icons";
import { Calendar } from "../calendar";

export function DatePicker({
	value,
	onChange,
}: {
	value: Date;
	onChange: (date: Date) => void;
}) {
	const [date, setDate] = React.useState<Date | undefined>(value);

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
			<PopoverContent className="z-[999] w-auto p-0">
				<Calendar
					mode="single"
					selected={date}
					onSelect={(date?: Date) => {
						setDate(date);

						date && onChange(date);
					}}
					initialFocus
				/>
			</PopoverContent>
		</Popover>
	);
}
