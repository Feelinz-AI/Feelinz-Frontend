import * as React from "react";
import { cn } from "@/lib/utils";

function InputGroup({ className, children, ...props }: React.ComponentProps<"div">) {
	return (
		<div
			data-slot="input-group"
			className={cn(
				"relative flex items-center w-full rounded-xl border border-input bg-background focus-within:ring-2 focus-within:ring-ring/50 focus-within:border-ring transition-all",
				className,
			)}
			{...props}
		>
			{children}
		</div>
	);
}

function InputGroupAddon({
	className,
	align = "inline-start",
	...props
}: React.ComponentProps<"div"> & { align?: "inline-start" | "inline-end" }) {
	return (
		<div
			data-slot="input-group-addon"
			className={cn(
				"flex items-center text-muted-foreground shrink-0",
				align === "inline-start" && "pl-3 pr-1",
				align === "inline-end" && "pr-3 pl-1",
				className,
			)}
			{...props}
		/>
	);
}

function InputGroupInput({ className, ...props }: React.ComponentProps<"input">) {
	return (
		<input
			data-slot="input-group-input"
			className={cn(
				"flex-1 w-full bg-transparent px-3 py-2 text-sm outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50",
				className,
			)}
			{...props}
		/>
	);
}

export { InputGroup, InputGroupAddon, InputGroupInput };
