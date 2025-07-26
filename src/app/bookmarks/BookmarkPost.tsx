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
import { useSubscribeToChannel } from "@/server/actions/explore/useExplore";

import CustomIcon from "@/components/reuseables/CustomIcon";
import AvatarWrapper from "@/components/ui/components/AvatarWrapper";
import useBookmarkToggle from "@/hooks/useBookmarkToggle";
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

function BookmarkPost({ post }: { post: BookmarkArticleType }) {
	const { userInfo } = useUser();
	const [isBookmarked, setIsBookmarked] = useState<boolean | null>(true);
	const [isSubscribedToChannel, setIsSubscribedToChannel] = useState(false);
	const [reaction, setReaction] = useState<ArticleReactionType>(null);
	const { handleBookmarkToggle, element: bookmarkElement } = useBookmarkToggle({
		isBookmarked,
		setIsBookmarked,
		article: post.article,
	});

	const { mutateAsync: toggleChannelSubscription } = useSubscribeToChannel();

	useEffect(() => {
		setIsSubscribedToChannel(post.article.channel?.is_favorited ?? false);
		if (post.article.reactions?.length) {
			const userReactionObject = post.article.reactions?.find(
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
		const bookmarked_article = post.article;
		return {
			id: String(bookmarked_article.id),
			channel: {
				id: bookmarked_article.channel.id,
				image: bookmarked_article.channel.image || images.default_channel,
				name: bookmarked_article.channel.name,
			},
			caption: bookmarked_article.caption,
			content: bookmarked_article.content,
			image: bookmarked_article.image,
			is_bookmarked: bookmarked_article?.is_bookmarked ?? false,
			title: bookmarked_article.title || "Unknown",
			created_at: bookmarked_article.created_at
				? dayjs(bookmarked_article.created_at).format("MMM DD, YYYY")
				: "",
			reactions: bookmarked_article.reactions,
		};
	}, [post]);

	const handleSubscribeToggle = async () => {
		try {
			await toggleChannelSubscription({
				channel_id: String(article.channel.id),
			});
		} catch (error: any) {
			console.log("ERROR", error);
		}
	};

	return (
		<>
			<li className="flex-column gap-2 pb-4 border-b border-border rounded-sm">
				<div className="grid grid-cols-[max-content_2fr_max-content] items-center gap-4 mb-1">
					<AvatarWrapper src={article.channel.image} />

					<div className="flex-column">
						<Link to={`/explore/${article.id}`} className="w-fit">
							<h3 className="leading-5 break-words">{article.title}</h3>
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
								icon={isSubscribedToChannel ? StarFilled : Star}
								className={
									isSubscribedToChannel ? "fill-yellow-400 size-7" : "size-7"
								}
							/>
						</button>

						<CustomShare post={post.article} />
					</div>
				</div>

				<p className="inline-block pr-1 my-1">
					{article.caption
						? truncateText(article.caption)
						: truncateText(article.content || "")}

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
							containerClassName="!cursor-default"
							className="!cursor-default"
						/>
						<CustomIcon
							icon={reaction === "dislike" ? DislikeFill : Dislike}
							iconBgVariant={"show-bg"}
							iconBgColor={"grey"}
							iconSize={"sm"}
							containerClassName="!cursor-default"
							className="!cursor-default"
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
