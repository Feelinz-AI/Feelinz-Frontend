import InfoModal from "@/app/_components/info-modal";
import { Modal } from "@/components/ui/components/Modal";
import { useState } from "react";

type Props = {
	isBookmarked: boolean | null;
	setIsBookmarked: React.Dispatch<React.SetStateAction<boolean | null>>;
};

function useBookmarkToggle({ isBookmarked, setIsBookmarked }: Props) {
	const [openModal, setOpenModal] = useState(false);

	const handleBookmarkToggle = () => {
		if (isBookmarked) {
			setOpenModal(true);
		} else {
			setIsBookmarked(true);
		}
	};

	const element = openModal && (
		<Modal openModal>
			<InfoModal
				description="Are you sure you want to remove this post from your list of bookmarks?"
				action={() => {
					setIsBookmarked(false);
					setOpenModal(false);
				}}
				actionText="Yes, Remove"
				cancelText="No"
				closeModal={() => setOpenModal(false)}
			/>
		</Modal>
	);
	return { handleBookmarkToggle, element };
}

export default useBookmarkToggle;
