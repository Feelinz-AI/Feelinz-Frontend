import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { SearchIcon } from "@/constants/icons";
import { InputHTMLAttributes, useEffect, useState } from "react";

type SearchProps = InputHTMLAttributes<HTMLInputElement> & {
	containerStyles?: string;
	hideIcon?: boolean;
	onChange: (value: string) => void;
};

function Search({
	onChange,
	containerStyles,
	hideIcon = false,
	placeholder = "Search...",
	...props
}: SearchProps) {
	const [value, setValue] = useState("");

	useEffect(() => {
		if (!props.disabled) {
			const timeout = setTimeout(() => onChange(value), 300);
			return () => clearTimeout(timeout);
		}
	}, [value, props.disabled]);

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
				onChange={(e) => !props.disabled && setValue(e.target.value)}
			/>
		</div>
	);
}

export default Search;
