import images from "@/constants/images";
import {
	BellFill,
	BellOutline,
	BookmarkFill,
	BookmarkOutline,
	Dislike,
	DislikeFill,
	Ellipsis,
	Heart,
	HeartFill,
} from "@/constants/icons";
import { truncateText } from "@/lib";
import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { PopoverComponent } from "@/components/ui/components/PopoverComponent";
import { ShareIcon } from "@/constants/icons";
import useHandleClickOutside from "@/hooks/useHandleClickOutside";
import CustomIcon from "@/components/reuseables/CustomIcon";
import AvatarWrapper from "@/components/ui/components/AvatarWrapper";
import useBookmarkToggle from "@/hooks/useBookmarkToggle";
import useReactToggle from "@/hooks/useReactToggle";

const card = {
	id: "2",
	is_bookmarked: false,
	reaction: null,
	title: "All The Single Ladies",
	body: "4 Things to never do as a single lady in your late 20 : When i hear alot of ladies talk about how men treat them badly because of some little things",
	image: images.post_1,
	avatar: "",
	created_at: "30 Aug 2024",
};

const popoverList = [
	{
		label: "Share",
		icon: ShareIcon,
	},
];

function Post() {
	const isMyPost = false;
	const postOwner: any = {
		id: 3,
		username: "Lucy",
		channelName: "",
	};
	const [isBookmarked, setIsBookmarked] = useState<boolean | null>(null);
	const [reaction, setReaction] = useState<ArticleReactionType>(null);
	const { handleBookmarkToggle, element } = useBookmarkToggle({
		isBookmarked,
		setIsBookmarked,
		article: card,
	});
	const { handleReaction } = useReactToggle({
		reaction,
		setReaction,
		article: card,
	});
	const [openPopover, setOpenPopover] = useState(false);
	const { contentRef, triggerRef } = useHandleClickOutside({
		open: openPopover,
		setOpen: setOpenPopover,
	});

	useEffect(() => {
		setIsBookmarked(card.is_bookmarked ?? false);
		setReaction(
			card.reaction === "like" || card.reaction === "dislike"
				? card.reaction
				: null
		);
	}, [card]);

	return (
		<>
			<li className="flex-column gap-2 pb-4 border-b border-border rounded-sm">
				<div className="grid grid-cols-[max-content_2fr_max-content] items-center gap-4 mb-1">
					<AvatarWrapper />

					<div className="flex-column">
						<Link to={`/explore/${postOwner.id}`} className="w-fit">
							<h3 className="leading-5 break-all">{card.title}</h3>
						</Link>
						{postOwner.channelName && (
							<span className="text-sm tracking-wide italic text-foreground-100 ">
								@{postOwner.channelName}
							</span>
						)}
					</div>

					<div className="row-flex gap-2 md:gap-3">
						{!isMyPost && (
							<button
								className="transition-all duration-300"
								onClick={handleBookmarkToggle}
							>
								<CustomIcon icon={isBookmarked ? BellFill : BellOutline} />
							</button>
						)}

						<PopoverComponent
							ref={triggerRef}
							contentRef={contentRef}
							containerStyles="w-32 z-[90]"
							list={popoverList}
							trigger={<CustomIcon icon={Ellipsis} />}
							renderItem={(item) => {
								const { label, icon: Icon } = item;

								return (
									<li className="popover-item row-flex-start gap-3.5">
										{Icon && <Icon className="size-5" />}
										<p className="flex-1">{label}</p>
									</li>
								);
							}}
						/>
					</div>
				</div>

				<p className="inline-block pr-1 my-1">
					{card.body ? truncateText(card.body) : ""}

					<Link to={`/explore/${postOwner.id}`} className="link ml-1">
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
							icon={reaction === "like" ? HeartFill : Heart}
							iconBgVariant={"show-bg"}
							iconBgColor={"grey"}
							iconSize={"sm"}
							action={() => handleReaction(reaction === "like" ? null : "like")}
						/>
						<CustomIcon
							icon={reaction === "dislike" ? DislikeFill : Dislike}
							iconBgVariant={"show-bg"}
							iconBgColor={"grey"}
							iconSize={"sm"}
							action={() =>
								handleReaction(reaction === "dislike" ? null : "dislike")
							}
						/>
						<CustomIcon
							icon={isBookmarked ? BookmarkFill : BookmarkOutline}
							iconBgVariant={"show-bg"}
							iconBgColor={"grey"}
							iconSize={"sm"}
							action={handleBookmarkToggle}
						/>
					</div>

					<p className="text-sm text-foreground-100">{card.created_at}</p>
				</div>
			</li>

			{element}
		</>
	);
}

export default Post;
