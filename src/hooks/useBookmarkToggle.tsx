import InfoModal from "@/app/_components/info-modal";
import { Modal } from "@/components/ui/components/Modal";
import { toggleBookmarkPost } from "@/redux/features/postSlice";
import { useBookmarkArticle } from "@/server/actions/explore/useExplore";
import { useAppDispatch } from "@/types";
import { useState } from "react";
// import { addStoredBookmark, removeStoredBookmark } from "@/constants/data";

interface Props {
	isBookmarked: boolean | null;
	article: Omit<ArticleType, "created_at" | "updated_at" | "channel_id">;
	setIsBookmarked: React.Dispatch<React.SetStateAction<boolean | null>>;
}
function useBookmarkToggle({ isBookmarked, article, setIsBookmarked }: Props) {
	const [openModal, setOpenModal] = useState(false);
	const { mutateAsync: toggleBookmartArticleMutation } = useBookmarkArticle();
	const dispatch = useAppDispatch();

	const handleBookmark = async (
		action: "add" | "remove",
		callback?: () => void,
	) => {
		setIsBookmarked(action === "add");

		// if (action === "add") {
		// 	addStoredBookmark(article as any);
		// } else {
		// 	removeStoredBookmark(String(article.id));
		// }

		try {
			dispatch(toggleBookmarkPost(article.id));
			await toggleBookmartArticleMutation({
				article_id: article.id,
				type: action === "add" ? "bookmark" : "unbookmark",
			});

			callback?.();
		} catch (error: unknown) {
			console.error("Error updating bookmark:", error);
		}
	};

	const handleBookmarkToggle = () => {
		if (isBookmarked) {
			setOpenModal(true);
		} else {
			// setIsBookmarked(true);
			handleBookmark("add");
		}
	};

	const element = openModal && (
		<Modal openModal>
			<InfoModal
				description="Are you sure you want to remove this post from your list of bookmarks?"
				action={() => {
					// setIsBookmarked(false);
					// handleBookmark("remove", () => setOpenModal(false));
					handleBookmark("remove");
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
