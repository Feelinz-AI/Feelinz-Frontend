import InfoModal from "@/app/_components/info-modal";
import { Modal } from "@/components/ui/components/Modal";
import { toggleBookmarkPost } from "@/redux/features/postSlice";
import { useBookmarkArticle } from "@/server/actions/explore/useExplore";
import { useAppDispatch, useAppSelector } from "@/types";
import { useState } from "react";

interface Article {
	id: string;
	[key: string]: any;
}

interface Props {
	isBookmarked: boolean | null;
	article: Article;
	setIsBookmarked: React.Dispatch<React.SetStateAction<boolean | null>>;
}
function useBookmarkToggle({ isBookmarked, article, setIsBookmarked }: Props) {
	const [openModal, setOpenModal] = useState(false);
	const { mutateAsync: toggleBookmartArticleMutation } = useBookmarkArticle();
	const dispatch = useAppDispatch();

	// @ts-ignore
	const { posts } = useAppSelector((state) => state.postSlice);
	// const is__article_bookmarked = posts.includes(article.id);

	const handleBookmark = async (
		action: "add" | "remove",
		callback?: () => void
	) => {
		setIsBookmarked(action === "add");

		try {
			dispatch(toggleBookmarkPost(article.id));
			await toggleBookmartArticleMutation({
				article_id: article.id,
				type: action === "add" ? "bookmark" : "unbookmark",
			});

			callback?.();
		} catch (error: any) {
			console.error("Error updating bookmark:", error);
			dispatch(toggleBookmarkPost(article.id));
			setIsBookmarked(action !== "add");
			// showToast("error", `Failed to ${action} bookmark. Please try again.`);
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
