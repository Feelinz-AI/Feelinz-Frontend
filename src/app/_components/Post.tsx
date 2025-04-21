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
import { useEffect, useMemo, useState } from "react";
import { PopoverComponent } from "@/components/ui/components/PopoverComponent";
import { ShareIcon } from "@/constants/icons";
import useHandleClickOutside from "@/hooks/useHandleClickOutside";
import CustomIcon from "@/components/reuseables/CustomIcon";
import AvatarWrapper from "@/components/ui/components/AvatarWrapper";
import useBookmarkToggle from "@/hooks/useBookmarkToggle";
import useReactToggle from "@/hooks/useReactToggle";
import dayjs from "dayjs";
import useUser from "@/hooks/useUser";
import useChannelSubscription from "@/hooks/useSubscribeToChannel";

const popoverList = [
	{
		label: "Share",
		icon: ShareIcon,
	},
];

function Post({ post }: { post: Article }) {
	const { userInfo } = useUser();
	const [isBookmarked, setIsBookmarked] = useState<boolean | null>(null);
	const [isSubscribedToChannel, setIsSubscribedToChannel] = useState<
		boolean | null
	>(null);
	const [reaction, setReaction] = useState<ArticleReactionType>(null);
	const { handleBookmarkToggle, element: bookmarkElement } = useBookmarkToggle({
		isBookmarked,
		setIsBookmarked,
		article: post,
	});
	const { handleSubscribeToggle, element: subscribeElement } =
		useChannelSubscription({
			isSubscribedToChannel,
			setIsSubscribedToChannel,
			article: post,
		});
	const { handleReaction } = useReactToggle({
		reaction,
		setReaction,
		article: post,
	});
	const [openPopover, setOpenPopover] = useState(false);
	const { contentRef, triggerRef } = useHandleClickOutside({
		open: openPopover,
		setOpen: setOpenPopover,
	});

	useEffect(() => {
		setIsBookmarked(post.is_bookmarked ?? false);
		if (post.reactions?.length) {
			const userReactionObject = post.reactions?.find(
				(reaction) => reaction.user_id === userInfo?.userId
			);
			if (!userReactionObject) {
				setReaction(null);
				return;
			}
			const userReaction =
				userReactionObject?.type === "like"
					? "like"
					: userReactionObject?.type === "unlike"
					? "dislike"
					: null;
			setReaction(userReaction);
		}
	}, [post]);

	const article = useMemo(() => {
		return {
			id: String(post.id),
			channel: {
				id: post.channel.id,
				image: post.channel.image || images.default_channel,
				name: post.channel.name,
			},
			content: post.content,
			// image: post.image,
			image: images.post_1,
			is_bookmarked: post?.is_bookmarked ?? false,
			title: post.title || "Unknown",
			created_at: post.created_at
				? dayjs(post.created_at).format("MMM DD, YYYY")
				: "",
			reactions: post.reactions,
		};
	}, [post]);

	return (
		<>
			<li className="flex-column gap-2 pb-4 border-b border-border rounded-sm">
				<div className="grid grid-cols-[max-content_2fr_max-content] items-center gap-4 mb-1">
					<AvatarWrapper src={article.channel.image} />

					<div className="flex-column">
						<Link to={`/explore/${article.id}`} className="w-fit">
							<h3 className="leading-5 break-all">{article.title}</h3>
						</Link>
						{article.channel.name && (
							<span className="text-sm tracking-wide italic text-foreground-100 ">
								@{article.channel.name}
							</span>
						)}
					</div>

					<div className="row-flex gap-2 md:gap-3">
						<button
							className="transition-all duration-300"
							onClick={handleSubscribeToggle}
						>
							<CustomIcon
								icon={isSubscribedToChannel ? BellFill : BellOutline}
							/>
						</button>

						<PopoverComponent
							ref={triggerRef}
							contentRef={contentRef}
							containerStyles="z-[90] !w-36"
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
					{article.content ? truncateText(article.content) : ""}

					<Link to={`/explore/${article.id}`} className="link ml-1">
						Read More
					</Link>
				</p>

				<div className="w-full h-[340px] md:h-[420px]">
					<img
						src={article.image}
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

					<p className="text-sm text-foreground-100">{article.created_at}</p>
				</div>
			</li>

			{bookmarkElement}
			{subscribeElement}
		</>
	);
}

export default Post;
