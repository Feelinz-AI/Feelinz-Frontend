import { cn } from "@/lib/utils";
import { cva, type VariantProps } from "class-variance-authority";
import { FC, RefObject, useRef, useState } from "react";
// import { SuccessParticles } from "../motion-primitives/particle-button";
import ClipLoader from "react-spinners/ClipLoader";

const buttonVariants = cva(
	"row-flex max-[400px]:text-sm sm:whitespace-nowrap leading-4 rounded-md font-semibold capitalize tracking-wide subpixel-antialiased shadow-sm filter transition duration-150 active:translate-y-0.5 active:brightness-90 disabled:cursor-not-allowed  [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
	{
		variants: {
			variant: {
				default:
					"w-max sm:min-w-[150px] bg-secondary text-white hover:brightness-75 disabled:border-none disabled:opacity-70",
				outline:
					"border border-input-100 text-foreground disabled:opacity-70 disabled:pointer-events-none",
				accent: "bg-accent text-white w-max",
				badge: "bg-secondary rounded-full text-white w-max",
			},
			size: {
				default: "max-h-11 py-2.5 sm:py-3 px-6",
				badge: "py-2.5 px-6",
				sm: "px-3 px-2.5",
				lg: "md:py-4 2xl:h-12",
			},
		},
		defaultVariants: {
			variant: "default",
			size: "default",
		},
	},
);

type ButtonVariantsProps = VariantProps<typeof buttonVariants>;

interface ButtonProps extends ButtonVariantsProps {
	title: string;
	className?: string;
	type?: "button" | "submit" | "reset";
	icon?: any;
	isLoading?: boolean;
	dir?: "left" | "right";
	disabled?: boolean;
	successDuration?: number;
	onClick?: (e?: React.MouseEvent<HTMLButtonElement>) => void;
}

const CustomButton: FC<ButtonProps> = ({
	title,
	className,
	type = "button",
	dir = "left",
	icon: Icon,
	onClick,
	isLoading = false,
	disabled = false,
	variant,
	successDuration = 1000,
	size,
}) => {
	const [showParticles, setShowParticles] = useState(false);
	const buttonRef = useRef<HTMLButtonElement>(null);

	const handleClick = async (e: React.MouseEvent<HTMLButtonElement>) => {
		setShowParticles(true);

		setTimeout(() => {
			setShowParticles(false);
			onClick?.(e);
		}, successDuration);
	};

	return (
		<>
			{/* {showParticles && (
				<SuccessParticles
					buttonRef={buttonRef as RefObject<HTMLButtonElement>}
				/>
			)} */}

			<button
				ref={buttonRef}
				type={type}
				disabled={disabled || isLoading}
				onClick={handleClick}
				className={cn(
					buttonVariants({ variant, size }),
					className,
					Icon && "gap-2",
					showParticles && "scale-95",
					"transition-transform duration-100",
				)}
			>
				{isLoading ? (
					<ClipLoader
						size={20}
						color="white"
						aria-label="Loading"
						data-testid="loader"
						className={cn(
							"row-flex text-white",
							variant === "outline" && "invert",
						)}
					/>
				) : (
					<>
						{Icon && dir === "left" && <Icon className="size-5 text-white " />}
						{title}
						{Icon && dir === "right" && <Icon className="size-5 text-white" />}
					</>
				)}
			</button>
		</>
	);
};

export default CustomButton;
