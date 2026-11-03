import { cn } from "@/lib/utils";
import React from "react";

export default function Container<P extends React.ElementType = "div">({
	children,
	className,
	...props
}: {
	children: React.ReactNode;
} & React.ComponentProps<P>) {
	return (
		<div
			className={cn(
				"rounded-2xl border-[0.6px] border-border bg-white shadow-2xs transition-all",
				className,
			)}
			{...props}
		>
			{children}
		</div>
	);
}
