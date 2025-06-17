import CustomIcon from "@/components/reuseables/CustomIcon";
import CustomSubmit from "@/components/reuseables/CustomSubmit";
import { AlertTriangle } from "@/constants/icons";
import { ReactNode, useMemo } from "react";

type Props = {
	type?: "confirm" | "alert";
	title?: string;
	isLoading?: boolean;
	description?: ReactNode;
	actionText?: string;
	cancelText?: string;
	action?: () => void;
	closeModal?: () => void;
};

const getIcon = (type: Props["type"]) => {
	switch (type) {
		case "confirm":
			return AlertTriangle;
		default:
			return AlertTriangle;
	}
};

function InfoModal({
	title,
	type = "confirm",
	description,
	isLoading,
	action,
	actionText = "Yes",
	cancelText = "Cancel",
	closeModal,
}: Props) {
	const Icon = useMemo(() => getIcon(type), [type]);

	return (
		<div className="flex-column items-center gap-4">
			<div className="relative mt-3">
				<CustomIcon icon={Icon} className="w-16 h-fit" />
			</div>

			<div className="flex-column mt-1 items-center gap-2">
				{title && <h3 className="text-center text-lg">{title}</h3>}
				{description && (
					<p className="max-w-[40ch] text-base text-center leading-6">
						{description}
					</p>
				)}
			</div>

			<CustomSubmit
				handleClose={closeModal!}
				handleSubmit={action!}
				actionText={actionText}
				cancelText={cancelText}
				isLoading={isLoading}
				containerStyles="w-full"
			/>
		</div>
	);
}

export default InfoModal;
