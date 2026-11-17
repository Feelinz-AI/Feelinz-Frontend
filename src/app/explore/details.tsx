import {
	ArrowBack,
	BookmarkFill,
	BookmarkOutline,
	Dislike,
	DislikeFill,
	Heart,
	HeartFill,
	Star,
	StarFilled,
} from "@/constants/icons";
import { useEffect, useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import { useAppSelector } from "@/types";
import { useGetArticleById } from "@/server/actions/explore/useExplore";
import { useParams } from "react-router-dom";
import { PostDetailsSkeleton } from "@/components/fallback/SkeletonLoader";
// import { mockArticles } from "@/constants/data";
import dayjs from "dayjs";
import BackArrow from "@/components/reuseables/BackArrow";
import CustomIcon from "@/components/reuseables/CustomIcon";
import AvatarWrapper from "@/components/ui/components/AvatarWrapper";
import images from "@/constants/images";
import useBookmarkToggle from "@/hooks/useBookmarkToggle";
import useReactToggle from "@/hooks/useReactToggle";
import useSubscribeToggle from "@/hooks/useSubscribeToggle";
import useUser from "@/hooks/useUser";
import MDEditor from "@uiw/react-md-editor";

function PostDetails() {
	const { id: article_id } = useParams();
	const { screenSize } = useAppSelector((state) => state.appState);
	const { userInfo } = useUser();

	const { data, isLoading, isError, error } = useGetArticleById(article_id!);

	const [isBookmarked, setIsBookmarked] = useState<boolean | null>(null);
	const [isSubscribedToChannel, setIsSubscribedToChannel] =
		useState<boolean>(false);
	const [reaction, setReaction] = useState<ArticleReactionType>(null);

	const post: ArticleType | null = useMemo(() => {
		// const targetArticle =
		// 	data ||
		// 	mockArticles.find((art) => art.id === article_id) ||
		// 	mockArticles[0];

		const targetArticle = data;
		if (!targetArticle) return null;
		return {
			id: String(targetArticle.id),
			channel_id: targetArticle.channel_id,
			channel: {
				id: targetArticle.channel?.id,
				image: targetArticle.channel?.image || images.default_channel,
				is_favorited: targetArticle.channel?.is_favorited ?? false,
				name: targetArticle.channel?.name || "",
				created_at: targetArticle.channel?.created_at || "",
				updated_at: targetArticle.channel?.updated_at || "",
			},
			caption: targetArticle.caption,
			content: targetArticle.content,
			image: targetArticle.image,
			is_bookmarked: targetArticle?.is_bookmarked ?? false,
			title: targetArticle.title,
			published_at: targetArticle.created_at
				? dayjs(targetArticle.created_at).format("MMM DD, YYYY")
				: "",
			created_at: targetArticle.created_at,
			updated_at: targetArticle.updated_at,
			reactions: targetArticle.reactions,
		};
	}, [data]);

	const { handleBookmarkToggle, element: bookmarkElement } = useBookmarkToggle({
		isBookmarked,
		setIsBookmarked,
		article: post!,
	});

	const { handleReaction } = useReactToggle({
		reaction,
		setReaction,
		article: post!,
	});

	const { handleSubscribeToggle } = useSubscribeToggle({
		isSubscribed: isSubscribedToChannel,
		setIsSubscribed: setIsSubscribedToChannel,
		channelId: String(post?.channel?.id || ""),
		postId: String(post?.id || ""),
	});

	useEffect(() => {
		if (post) {
			setIsBookmarked(post.is_bookmarked ?? false);
			setIsSubscribedToChannel(post.channel?.is_favorited ?? false);

			if (post.reactions?.length) {
				const userReactionObject = post.reactions.find(
					(r: { user_id?: string; type?: string }) =>
						r.user_id === userInfo?.id,
				);
				if (!userReactionObject) {
					setReaction(null);
				} else {
					const userReaction =
						userReactionObject.type === "like"
							? "like"
							: userReactionObject.type === "unlike" ||
								  userReactionObject.type === "dislike"
								? "dislike"
								: null;
					setReaction(userReaction);
				}
			} else {
				setReaction(null);
			}
		}
	}, [post, userInfo?.id]);

	// @ts-ignore
	const paragraphs = useMemo(() => {
		if (!post?.content) return [];
		return post.content
			.split("\n")
			.filter((line: string) => line.trim() !== "");
	}, [post?.content]);

	if (isLoading) {
		return (
			<div className="loader-container">
				<PostDetailsSkeleton />
			</div>
		);
	}

	if (isError || !post) {
		return (
			<div className="max-w-2xl mx-auto py-8 text-center min-h-[50vh] md:h-[80vh] grid place-items-center">
				<div>
					<h2 className="text-xl font-semibold">Unable to Load Article</h2>
					<p className="mt-2 text-gray-600">
						{error?.message || "Something went wrong. Please try again later."}
					</p>
				</div>
			</div>
		);
	}

	if (!post) return null;

	return (
		<>
			<div
				className={cn(
					screenSize < 768
						? "fixed inset-0 z-[200] overflow-y-auto mb-[3.5rem] bg-background"
						: "",
				)}
			>
				{/* BANNER */}
				<div className="relative h-[60vh] max-h-[420px] flex overflow-hidden">
					<div
						className="flex w-full flex-grow bg-cover bg-no-repeat bg-center bg-background-skeleton"
						style={{ backgroundImage: `url('${post.image || ""}')` }}
					/>

					<div className="absolute top-3 inset-x-2.5 sm:top-5 sm:inset-x-4 row-flex-btwn gap-4">
						<BackArrow>
							<CustomIcon
								icon={ArrowBack}
								iconBgVariant={"show-bg"}
								containerClassName="bg-white/80 size-8"
								className="hover:opacity-100"
							/>
						</BackArrow>
					</div>

					<div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/30 via-30% pointer-events-none" />

					<div className="absolute bottom-4 left-4 md:left-6 md:bottom-6 text-white">
						<h2 className="text-2xl sm:text-3xl">{post.title}</h2>
					</div>
				</div>

				{/* CONTENT */}
				<div className="max-w-2xl mx-auto sm:mt-3 mb-5">
					<div className="grid grid-cols-[max-content_1fr_max-content] items-center gap-3.5 py-3 px-4 border-b border-border">
						<AvatarWrapper src={post.channel?.image || undefined} />
						<h3 className="flex-1">{post.channel?.name}</h3>

						<div className="row-flex gap-2 md:gap-3">
							<CustomIcon
								action={handleSubscribeToggle}
								icon={isSubscribedToChannel ? StarFilled : Star}
								className={cn(
									"size-6",
									isSubscribedToChannel ? "fill-yellow-400" : "",
								)}
							/>

							<CustomIcon
								icon={isBookmarked ? BookmarkFill : BookmarkOutline}
								action={handleBookmarkToggle}
								className={cn(isBookmarked && "fill-accent", "size-6")}
							/>
						</div>
					</div>

					{/* <div className="flex flex-col gap-6 mt-4 pb-6 max-lg:px-3">
						{paragraphs.map((paragraph: string, index: number) => (
							<p key={index} className="text-gray-800">
								{paragraph}
							</p>
						))}
					</div> */}

					<div className="flex flex-col mt-6 pb-6 max-lg:px-3">
						<MDEditor.Markdown
							source={post?.content || ""}
							style={{ whiteSpace: "pre-wrap" }}
						/>
					</div>

					<div className="row-flex-btwn gap-5 py-4 border-t border-border mt-6 px-4">
						<div className="row-flex-start gap-3">
							<CustomIcon
								icon={reaction === "like" ? HeartFill : Heart}
								iconBgVariant={"show-bg"}
								iconBgColor={"grey"}
								iconSize={"sm"}
								action={() =>
									handleReaction(reaction === "like" ? null : "like")
								}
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

						<p className="text-sm text-foreground-100">{post.published_at}</p>
					</div>
				</div>
			</div>

			{bookmarkElement}
		</>
	);
}

export default PostDetails;
