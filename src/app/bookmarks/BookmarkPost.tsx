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

type BookmarkArticleType = {
	article: ArticleType;
	article_id: string;
	created_at: string;
	id: string;
	user_id: string;
};

function BookmarkPost({
	post,
}: {
	post: BookmarkArticleType | ArticleType | any;
}) {
	const { userInfo } = useUser();
	const articleData: ArticleType = post?.article || post;
	const [isBookmarked, setIsBookmarked] = useState<boolean | null>(true);
	const [isSubscribedToChannel, setIsSubscribedToChannel] = useState(false);
	const [reaction, setReaction] = useState<ArticleReactionType>(null);

	const { handleBookmarkToggle, element: bookmarkElement } = useBookmarkToggle({
		isBookmarked,
		setIsBookmarked,
		article: articleData,
	});

	const { handleReaction } = useReactToggle({
		reaction,
		setReaction,
		article: articleData,
	});

	const { handleSubscribeToggle } = useSubscribeToggle({
		isSubscribed: isSubscribedToChannel,
		setIsSubscribed: setIsSubscribedToChannel,
		channelId: String(articleData.channel?.id || ""),
		postId: String(articleData.id),
	});

	useEffect(() => {
		setIsSubscribedToChannel(articleData.channel?.is_favorited ?? false);
		if (articleData.reactions?.length) {
			const userReactionObject = articleData.reactions.find(
				(r: any) => r.user_id === userInfo?.userId,
			);
			if (!userReactionObject) {
				setReaction(null);
				return;
			}
			const userReaction =
				userReactionObject.type === "like"
					? "like"
					: userReactionObject.type === "unlike" ||
						  userReactionObject.type === "dislike"
						? "dislike"
						: null;
			setReaction(userReaction);
		}
	}, [articleData, userInfo?.userId]);

	const article = useMemo(() => {
		return {
			id: String(articleData.id),
			channel: {
				id: articleData.channel?.id,
				image: articleData.channel?.image || images.default_channel,
				name: articleData.channel?.name || "",
			},
			caption: articleData.caption,
			content: articleData.content,
			image: articleData.image,
			is_bookmarked: articleData?.is_bookmarked ?? true,
			title: articleData.title || "Unknown",
			created_at: articleData.created_at
				? dayjs(articleData.created_at).format("MMM DD, YYYY")
				: "",
			reactions: articleData.reactions,
		};
	}, [articleData]);

	return (
		<>
			<li className="flex-column gap-2 pb-4 border-b border-border rounded-sm">
				<div className="grid grid-cols-[max-content_1fr_max-content] items-center gap-2 sm:gap-4 mb-1">
					<AvatarWrapper src={article.channel.image} />

					<div className="flex-column min-w-0">
						<Link to={`/explore/${article.id}`} className="w-fit max-w-full">
							<h3 className="leading-5 break-words font-semibold line-clamp-2">
								{article.title}
							</h3>
						</Link>
						{article.channel.name && (
							<span className="text-xs tracking-wide text-foreground-100 truncate">
								@{article.channel.name}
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

						<CustomShare post={articleData} />
					</div>
				</div>

				<p className="inline-block pr-1 my-1">
					{article.caption
						? article.caption
						: truncateText(article.content || "")}

					<Link to={`/explore/${article.id}`} className="link ml-1 text-sm">
						Read More
					</Link>
				</p>

				{article.image && (
					<div className="w-full h-[260px] sm:h-[340px] md:h-[420px] rounded-xl overflow-hidden bg-background-100 border border-border/60">
						<img
							src={article.image}
							alt=""
							className="size-full object-cover object-center"
						/>
					</div>
				)}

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
		</>
	);
}

export default BookmarkPost;
