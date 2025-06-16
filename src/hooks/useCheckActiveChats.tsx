import { useCallback, useState } from "react";
import { Modal } from "@/components/ui/components/Modal";
import useUser from "./useUser";
import InfoModal from "@/app/_components/info-modal";

function useCheckActiveChats({ callback }: { callback: () => void }) {
	const { userInfo } = useUser();
	const [openModal, setOpenModal] = useState(false);

	const handleCheck = useCallback(() => {
		if ((userInfo as any)?.active_chats >= 3) {
			setOpenModal(true);
		} else {
			callback();
		}
	}, [userInfo]);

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
			/>
		</Modal>
	);
	return { handleCheck, element };
}

export default useCheckActiveChats;
