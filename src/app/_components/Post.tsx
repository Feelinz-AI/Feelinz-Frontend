import images from "@/constants/images";
import {
	Star,
	StarFilled,
	BookmarkFill,
	BookmarkOutline,
	Dislike,
	DislikeFill,
	Heart,
	HeartFill,
} from "@/constants/icons";
import { truncateText } from "@/lib";
import { Link } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";
import CustomIcon from "@/components/reuseables/CustomIcon";
import AvatarWrapper from "@/components/ui/components/AvatarWrapper";
import useBookmarkToggle from "@/hooks/useBookmarkToggle";
import useReactToggle from "@/hooks/useReactToggle";
import useSubscribeToggle from "@/hooks/useSubscribeToggle";
import dayjs from "dayjs";
import useUser from "@/hooks/useUser";
import CustomShare from "@/components/reuseables/CustomShare";

function Post({ post }: { post: ArticleType | any }) {
	const rawArticle: ArticleType = post?.article || post;
	const { userInfo } = useUser();
	const [isBookmarked, setIsBookmarked] = useState<boolean | null>(null);
	const [isSubscribedToChannel, setIsSubscribedToChannel] = useState(false);
	const [reaction, setReaction] = useState<ArticleReactionType>(null);

	const { handleBookmarkToggle, element: bookmarkElement } = useBookmarkToggle({
		isBookmarked,
		setIsBookmarked,
		article: rawArticle,
	});
	const { handleReaction } = useReactToggle({
		reaction,
		setReaction,
		article: rawArticle,
	});
	const { handleSubscribeToggle } = useSubscribeToggle({
		isSubscribed: isSubscribedToChannel,
		setIsSubscribed: setIsSubscribedToChannel,
		channelId: String(rawArticle.channel?.id || ""),
		postId: String(rawArticle.id),
	});

	useEffect(() => {
		setIsBookmarked(rawArticle.is_bookmarked ?? false);
		setIsSubscribedToChannel(rawArticle.channel?.is_favorited ?? false);

		if (rawArticle.reactions?.length) {
			const userReactionObject = rawArticle.reactions?.find(
				(reaction) => reaction.user_id === userInfo?.userId,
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
	}, [rawArticle, userInfo?.userId]);

	const article = useMemo(() => {
		return {
			id: String(rawArticle.id),
			channel: {
				id: rawArticle.channel?.id,
				image: rawArticle.channel?.image || images.default_channel,
				name: rawArticle.channel?.name,
			},
			caption: rawArticle.caption,
			content: rawArticle.content,
			image: rawArticle.image || "",
			is_bookmarked: rawArticle?.is_bookmarked ?? false,
			title: rawArticle.title || "Unknown",
			created_at: rawArticle.created_at
				? dayjs(rawArticle.created_at).format("MMM DD, YYYY")
				: "",
			reactions: rawArticle.reactions,
		};
	}, [rawArticle]);

	return (
		<>
			<li className="flex-column gap-2 pb-4 border-b border-border last:border-none rounded shadow-sm mt-3">
				<div className="grid grid-cols-[max-content_1fr_max-content] items-center gap-2 sm:gap-4 mb-1 px-1.5">
					<AvatarWrapper src={article.channel?.image} />

					<div className="flex-column gap-1.5 min-w-0">
						<Link
							to={`/explore/${article.id}`}
							className="w-fit max-w-full pr-1"
						>
							<h3 className="break-words font-semibold leading-tight group-hover:opacity-80 transition line-clamp-2">
								{article.title}
							</h3>
						</Link>
						{article.channel?.name && (
							<span className="text-xs font-normal tracking-wide text-foreground-100 truncate">
								{article.channel?.name}
							</span>
						)}
					</div>

					<div className="row-flex gap-2 md:gap-3 shrink-0">
						<button
							className="transition-all duration-300"
							onClick={() => handleSubscribeToggle()}
						>
							<CustomIcon
								icon={isSubscribedToChannel ? StarFilled : Star}
								className={
									isSubscribedToChannel ? "fill-yellow-400 size-7" : "size-7"
								}
							/>
						</button>

						<CustomShare post={post} />
					</div>
				</div>

				<p className="inline-block px-1 text-sm sm:text-base mt-2.5 leading-relaxed font-normal">
					{article.caption
						? // ? article.caption + "..."
							article.caption
						: truncateText(article.content || "")}

					<Link to={`/explore/${article.id}`} className="link ml-1 text-sm">
						Read More
					</Link>
				</p>

				{article.image && (
					<div className="w-full h-[260px] sm:h-[360px] md:h-[420px] mt-3 rounded-xl overflow-hidden bg-background-100 border border-border/60">
						<img
							src={article.image}
							alt=""
							className="size-full object-cover object-[center_30%]"
						/>
					</div>
				)}

				<div className="row-flex-btwn gap-5 px-2 mt-1.5 ">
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
		</>
	);
}

export default Post;
