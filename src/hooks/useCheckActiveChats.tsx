import { useCallback, useState } from "react";
import { Modal } from "@/components/ui/components/Modal";
import useUser from "./useUser";
import InfoModal from "@/app/_components/info-modal";

function useCheckActiveChats({
	callback,
	isLoading,
	slotsCount,
}: {
	callback: () => void;
	isLoading?: boolean;
	slotsCount?: number;
}) {
	const { userInfo } = useUser();
	const [openModal, setOpenModal] = useState(false);

	const handleCheck = useCallback(() => {
		const count = slotsCount ?? userInfo?.active_chats ?? 0;
		if (count >= 2) {
			setOpenModal(true);
		} else {
			callback();
		}
	}, [userInfo, slotsCount, callback]);

	const handleModalAction = useCallback(() => {
		setOpenModal(false);
		callback();
	}, []);

	const element = (
		<Modal openModal={openModal}>
			<InfoModal
				description="Your earliest chat will be deleted to create room for this new one"
				action={handleModalAction}
				actionText="Proceed"
				isLoading={isLoading}
			/>
		</Modal>
	);
	return { handleCheck, element };
}

export default useCheckActiveChats;
