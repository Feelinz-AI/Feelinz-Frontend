import CustomIcon from "@/components/reuseables/CustomIcon";
import AvatarWrapper from "@/components/ui/components/AvatarWrapper";
import images from "@/constants/images";
import {
	BellFill,
	BellOutline,
	Bookmark,
	Dislike,
	Ellipsis,
	Heart,
} from "@/constants/icons";
import { truncateText } from "@/lib";
import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { Modal } from "@/components/ui/components/Modal";
import InfoModal from "./info-modal";

const card = {
	title: "All The Single Ladies",
	body: "4 Things to never do as a single lady in your late 20 : When i hear alot of ladies talk about how men treat them badly because of some little things",
	image: images.post_1,
	avatar: "",
	created_at: "30 Aug 2024",
};

function Post() {
	// @ts-ignore
	const isLiked = true;
	const isMyPost = false;
	const postOwner: any = {};
	const [isBookmarked, setIsBookmarked] = useState<boolean | null>(null);
	const [openModal, setOpenModal] = useState<{
		type: "confirm" | null;
		post: any;
	}>({
		type: null,
		post: null,
	});

	useEffect(() => {
		if (isBookmarked === null) return;
		if (isBookmarked === false) {
			setOpenModal({ type: "confirm", post: {} });

			// Reset `isBookmarked` after modal interaction
			setTimeout(() => setIsBookmarked(null), 500);
		}
	}, [isBookmarked]);

	return (
		<>
			<li className="flex-column gap-2 pb-4 border-b border-border rounded-sm">
				<div className="grid grid-cols-[max-content_2fr_max-content] items-center gap-4 mb-1">
					<Link to={`/profile/${postOwner.username}`}>
						<AvatarWrapper />
					</Link>

					<Link to={`/profile/${postOwner.username}`} className="flex-column">
						<h3 className="leading-5">{card.title}</h3>
						{postOwner.username && (
							<span className="text-xs italic text-foreground-100 -mt-1">
								@{postOwner.username}
							</span>
						)}
					</Link>

					<div className="row-flex gap-2 md:gap-3">
						{!isMyPost ? (
							<button
								className="[&>*]:transition-all duration-300"
								onClick={() => setIsBookmarked((prev) => !prev)}
							>
								<CustomIcon icon={isBookmarked ? BellFill : BellOutline} />
							</button>
						) : null}
						<CustomIcon icon={Ellipsis} />
					</div>
				</div>

				<p className="inline-block pr-1 my-1">
					{card.body ? truncateText(card.body) : ""}

					<Link to={"3"} className="link ml-1">
						Read More
					</Link>
				</p>

				<div className="w-full h-[340px] md:h-[420px]">
					<img
						src={card.image}
						alt=""
						className="size-full object-cover object-center"
					/>
				</div>

				<div className="row-flex-btwn gap-5 px-2 my-0.5">
					<div className="row-flex-start gap-3">
						<CustomIcon
							icon={Heart}
							iconBgVariant={"show-bg"}
							iconBgColor={"grey"}
							iconSize={"sm"}
						/>
						<CustomIcon
							icon={Dislike}
							iconBgVariant={"show-bg"}
							iconBgColor={"grey"}
							iconSize={"sm"}
						/>
						<CustomIcon
							icon={Bookmark}
							iconBgVariant={"show-bg"}
							iconBgColor={"grey"}
							iconSize={"sm"}
						/>
					</div>

					<p className="text-sm text-foreground-100">{card.created_at}</p>
				</div>
			</li>

			{openModal.type === "confirm" && (
				<Modal openModal>
					<InfoModal
						description="Are you sure you want to remove this post from your list of bookmarks?"
						action={() => null}
						actionText="Yes, Remove"
						cancelText="No"
						closeModal={() => setOpenModal({ type: null, post: null })}
					/>
				</Modal>
			)}
		</>
	);
}

export default Post;
