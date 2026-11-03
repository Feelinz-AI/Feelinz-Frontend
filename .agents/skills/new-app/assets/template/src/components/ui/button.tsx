import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";

const buttonVariants = cva(
	"group/button inline-flex shrink-0 items-center justify-center rounded-xl border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-all outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive cursor-pointer disabled:cursor-not-allowed",
	{
		variants: {
			variant: {
				default:
					"bg-primary text-primary-foreground hover:bg-primary/90 font-semibold shadow-2xs",
				outline:
					"border-border bg-background hover:bg-muted hover:text-foreground",
				outlineGray:
					"border-gray-200 text-gray-700 font-medium hover:bg-gray-100",
				secondary:
					"bg-secondary text-secondary-foreground hover:bg-secondary/80",
				ghost:
					"rounded-lg p-0 text-gray-500 hover:text-gray-800 hover:bg-muted/80",
				destructive:
					"bg-destructive/10 text-destructive hover:bg-destructive/20",
				link: "text-primary underline-offset-4 hover:underline font-medium hover:text-emerald-900 select-none",
				icon: "rounded-lg border-border bg-background hover:bg-muted hover:text-foreground",
			},
			size: {
				default: "h-10 gap-2 px-3.5 py-2.5",
				xs: "h-6 gap-1 px-2 text-xs",
				sm: "h-8 gap-2 text-[13px] px-2.5",
				lg: "h-12 gap-1.5 px-4 text-base",
				icon: "size-10",
				"icon-sm": "size-8",
				link: "text-sm gap-1.5",
			},
		},
		defaultVariants: {
			variant: "default",
			size: "default",
		},
	},
);

function Button({
	className,
	variant = "default",
	size = "default",
	asChild = false,
	isLoading = false,
	children,
	showLoadingText,
	...props
}: React.ComponentProps<"button"> &
	VariantProps<typeof buttonVariants> & {
		asChild?: boolean;
		isLoading?: boolean;
		showLoadingText?: string;
	}) {
	const Comp = asChild ? Slot.Root : "button";

	return (
		<Comp
			data-slot="button"
			data-variant={variant}
			data-size={size}
			className={cn(buttonVariants({ variant, size, className }))}
			{...props}
		>
			{isLoading ? (
				<>
					<Loader2 size={16} className="animate-spin size-4" />
					{showLoadingText ? ` ${showLoadingText}...` : ""}
				</>
			) : (
				children
			)}
		</Comp>
	);
}

export { Button, buttonVariants };
