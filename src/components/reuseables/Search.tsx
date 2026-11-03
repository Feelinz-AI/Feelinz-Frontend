import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { SearchIcon } from "@/constants/icons";
import { InputHTMLAttributes, useEffect, useMemo, useState } from "react";
import debounce from "lodash/debounce"; // Ensure lodash is installed

type SearchProps = Omit<InputHTMLAttributes<HTMLInputElement>, "onChange"> & {
	containerStyles?: string;
	hideIcon?: boolean;
	onChange: (value: string) => void;
};

function Search({
	onChange,
	containerStyles,
	hideIcon = false,
	placeholder = "Search...",
	value: externalValue,
	...props
}: SearchProps) {
	const [value, setValue] = useState(
		typeof externalValue === "string" ? externalValue : ""
	);

	useEffect(() => {
		if (typeof externalValue === "string" && externalValue !== value) {
			setValue(externalValue);
		}
	}, [externalValue]);

	const debouncedOnChange = useMemo(
		() => debounce((val: string) => onChange(val), 500),
		[onChange]
	);

	useEffect(() => {
		return () => {
			debouncedOnChange.cancel();
		};
	}, [debouncedOnChange]);

	const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const newValue = e.target.value;
		if (!props.disabled) {
			setValue(newValue);
			debouncedOnChange(newValue);
		}
	};

	return (
		<div
			className={cn(
				"row-flex-start rounded-lg border border-input py-1",
				!hideIcon && "px-2.5",
				containerStyles
			)}
		>
			{!hideIcon && <SearchIcon className="size-5 text-foreground-100" />}

			<Input
				value={value}
				{...props}
				placeholder={placeholder}
				className="i-reset h-7 sm:h-9"
				onChange={handleChange}
			/>
		</div>
	);
}

export default Search;
