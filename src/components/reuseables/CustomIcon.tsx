import { cn } from "@/lib/utils";
import { cva, VariantProps } from "class-variance-authority";
import { forwardRef } from "react";

const iconBgVariants = cva("", {
	variants: {
		iconBgVariant: {
			default: "",
			"show-bg":
				"grid size-9 cursor-pointer place-items-center rounded-full leading-none shadow",
			loader:
				"grid size-7 pointer-events-none place-items-center rounded-full leading-none bg-background",
		},
		iconBgColor: {
			default: "bg-background",
			grey: "bg-[#F1F1F1]",
			secondary: "",
		},

		defaultVariants: {
			iconBgVariant: "default",
			iconBgColor: "default",
		},
	},
});

const iconVariants = cva("object-contain icon", {
	variants: {
		iconColor: {
			default: "",
			white: "text-white",
			// loader: "text-[#282828]",
			loader: "text-white",
		},
		iconSize: {
			default: "size-6",
			sm: "size-4 md:size-5",
			md: "size-8",
			lg: "size-10 md:size-12",
		},
	},

	defaultVariants: {
		iconColor: "default",
		iconSize: "default",
	},
});

type IconBgVariantsProps = VariantProps<typeof iconBgVariants>;
type IconVariantsProps = VariantProps<typeof iconVariants>;

interface IconProps extends IconBgVariantsProps, IconVariantsProps {
	title?: string;
	action?: () => void;
	icon: any;
	className?: string;
	containerClassName?: string;
}

const CustomIcon = forwardRef<any, IconProps>(
	(
		{
			title = "",
			icon: Icon,
			action,
			iconColor,
			iconSize,
			iconBgVariant,
			iconBgColor = "default",
			className,
			containerClassName,
		},
		ref
	) => {
		return (
			<div ref={ref}>
				{iconBgVariant === "show-bg" ? (
					<div
						title={title}
						className={cn(
							iconBgVariants({ iconBgVariant, iconBgColor }),
							containerClassName
						)}
						onClick={() => (action ? action?.() : null)}
					>
						<Icon
							className={cn(
								iconVariants({ iconColor, iconSize }),
								"mt-0.5",
								className
							)}
						/>
					</div>
				) : (
					<Icon
						title={title}
						onClick={() => (action ? action?.() : null)}
						className={cn(iconVariants({ iconColor, iconSize }), className)}
					/>
				)}
			</div>
		);
	}
);

export default CustomIcon;
