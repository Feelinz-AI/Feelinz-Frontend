import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

type AvatarProps = {
	src?: string;
	fallback?: string;
	containerClassName?: string;
};

function AvatarWrapper({
	src,
	fallback = "",
	containerClassName,
}: AvatarProps) {
	return (
		<Avatar
			className={cn(
				"icon place-items-center leading-none bg-background-avatar border border-border transition-all clip-circle group overflow-hidden",
				containerClassName
			)}
		>
			<AvatarImage
				src={src}
				className="group-hover:scale-105 object-cover user-select-none"
			/>
			<AvatarFallback className="leading-none mt-px tracking-wider">
				{fallback}
			</AvatarFallback>
		</Avatar>
	);
}

export default AvatarWrapper;
