import CustomButton from "@/components/reuseables/CustomButton";
import CustomIcon from "@/components/reuseables/CustomIcon";
import { AlertTriangle } from "@/constants/icons";
import { useMemo } from "react";

type Props = {
	type?: "confirm" | "alert";
	title?: string;
	description?: string;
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
	action,
	actionText = "Yes",
	cancelText = "Cancel",
	closeModal,
}: Props) {
	const Icon = useMemo(() => getIcon(type), [type]);

	return (
		<div className="grid place-items-center">
			<div className="flex-column !items-center gap-4">
				<div className="relative mt-3">
					<CustomIcon icon={Icon} className="h-fit w-fit" />
				</div>

				<div className="flex-column mt-2 !items-center gap-2">
					{title && <h3 className="text-center text-lg">{title}</h3>}
					{description && (
						<p className="max-w-[38ch] text-center leading-5">{description}</p>
					)}

					<div className="w-full flex-column min-[500px]:grid grid-cols-[1fr_1fr] gap-x-3 gap-y-2 mt-8">
						<CustomButton onClick={action} title={actionText} />
						<CustomButton onClick={closeModal} title={cancelText} />
					</div>
				</div>
			</div>
		</div>
	);
}

export default InfoModal;
