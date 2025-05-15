import BackArrow from "@/components/reuseables/BackArrow";
import CustomIcon from "@/components/reuseables/CustomIcon";
import AvatarWrapper from "@/components/ui/components/AvatarWrapper";
import images from "@/constants/images";
import {
	ArrowBack,
	BellFill,
	BellOutline,
	BookmarkFill,
	BookmarkOutline,
} from "@/constants/icons";
import { useEffect, useMemo, useState } from "react";
import { cn, showToast } from "@/lib/utils";
import { useAppSelector } from "@/types";
import {
	useGetArticleById,
	useSubscribeToChannel,
} from "@/server/actions/explore/useExplore";
import { useParams } from "react-router-dom";
import { PostDetailsSkeleton } from "@/components/fallback/SkeletonLoader";
import dayjs from "dayjs";
import useBookmarkToggle from "@/hooks/useBookmarkToggle";

function PostDetails() {
	const { id: article_id } = useParams();
	const { screenSize } = useAppSelector((state) => state.appState);

	const { data, isLoading, isError, error } = useGetArticleById(article_id!);
	const [isBookmarked, setIsBookmarked] = useState<boolean | null>(null);
	const [isSubscribedToChannel, setIsSubscribedToChannel] =
		useState<boolean>(false);

	const { mutateAsync: toggleChannelSubscription } = useSubscribeToChannel();

	const post = useMemo(() => {
		if (!data) return null;
		return {
			id: String(data.id),
			channel: {
				id: data.channel.id,
				image: data.channel.image || images.default_channel,
				is_favorited: data.channel.is_favorited ?? false,
				name: data.channel.name || "All the Single Ladies",
			},
			content: data.content,
			banner: data.image,
			is_bookmarked: data?.is_bookmarked ?? false,
			title: data.title,
			published_at: data.created_at
				? dayjs(data.created_at).format("MMM DD, YYYY")
				: "",
			reactions: data.reactions,
		};
	}, [data]);

	const { handleBookmarkToggle, element: bookmarkElement } = useBookmarkToggle({
		isBookmarked,
		setIsBookmarked,
		article: post!,
	});

	useEffect(() => {
		if (isError) {
			showToast(
				"error",
				"Failed to load article details",
				error?.message || "Please try again later."
			);
		}
	}, [isError, error]);

	useEffect(() => {
		if (post) {
			setIsBookmarked(post.is_bookmarked);
			setIsSubscribedToChannel(post.channel.is_favorited);
		}
	}, [post]);

	const handleSubscribeToggle = async () => {
		try {
			await toggleChannelSubscription({
				channel_id: String(post?.channel.id),
			});
		} catch (error: any) {
			console.log("ERROR", error);
		}
	};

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
		2;
	}

	if (isError || !post) {
		return (
			<div className="max-w-2xl mx-auto py-8 text-center h-[722vh] md:h-[80vh] grid place-items-center">
				<div>
					<h2 className="text-xl font-semibold">Unable to Load Article</h2>
					<p className="mt-2 text-gray-600">
						{error?.message || "Something went wrong. Please try again later."}
					</p>
				</div>
			</div>
		);
	}

	return (
		<>
			<div
				className={cn(
					screenSize < 768
						? "fixed inset-0 z-[200] overflow-y-auto mb-[3.5rem]"
						: ""
				)}
			>
				{/* BANNER */}
				<div className="relative h-[60vh] max-h-[420px] flex overflow-hidden">
					<div
						className="flex w-full flex-grow bg-cover bg-no-repeat bg-center bg-[#e0e0e0]"
						style={{ backgroundImage: `url('${post.banner}')` }}
					/>

					<div className="absolute top-3 inset-x-2.5 sm:top-5 sm:inset-x-4 row-flex-btwn gap-4">
						<BackArrow>
							<CustomIcon
								icon={ArrowBack}
								iconBgVariant={"show-bg"}
								containerClassName="bg-white/60 size-8"
								className="hover:opacity-100"
							/>
						</BackArrow>

						<CustomIcon
							icon={isBookmarked ? BookmarkFill : BookmarkOutline}
							iconBgVariant={"show-bg"}
							containerClassName={cn(
								"transition transition-colors duration-200 size-8",
								isBookmarked ? "bg-black/30" : "bg-white/40"
							)}
							className={cn(
								isBookmarked ? "fill-accent" : "stroke-accent",
								"size-[22px]"
							)}
							action={handleBookmarkToggle}
						/>
					</div>

					<div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/30 via-30% pointer-events-none" />

					<div className="absolute bottom-4 left-4 md:left-6 md:bottom-6 text-white">
						<h2 className="text-2xl sm:text-3xl">{post.title}</h2>
					</div>
				</div>

				{/* CONTENT */}
				<div className="max-w-2xl mx-auto sm:mt-3 mb-8">
					<div className="grid grid-cols-[max-content_1fr_max-content] items-center gap-3.5 py-3 px-4 border-b border-border">
						<AvatarWrapper src={post.channel.image} />
						<h3 className="flex-1">{post.channel.name}</h3>
						<CustomIcon
							icon={isSubscribedToChannel ? BellFill : BellOutline}
							className="size-6 md:size-7"
							action={handleSubscribeToggle}
						/>
					</div>

					<div className="flex flex-col gap-6 mt-4 pb-6 max-lg:px-3">
						{paragraphs.map((paragraph: string, index: number) => (
							<p key={index} className="text-gray-800">
								{paragraph}
							</p>
						))}
					</div>
				</div>
			</div>

			{bookmarkElement}
		</>
	);
}

export default PostDetails;

// const content = [
// 	{
// 		introduction:
// 			"As a single woman in her late 20s, navigating the dating landscape can be an exhilarating yet daunting experience. The thrill of meeting new people and the hope of finding a meaningful connection can be both exciting and overwhelming. Here are four key pitfalls to steer clear of as you embark on this journey",
// 	},
// 	{
// 		label: "Rushing into Relationships:",
// 		body: "It’s easy to feel pressured to settle down when you see friends tying the knot and starting families. \n However, it’s crucial to resist the urge to rush into a relationship simply because it seems like the next logical step. Instead, take your time to find a partnership that genuinely brings you joy and satisfaction. Remember, a fulfilling relationship is built on mutual respect and understanding, not on societal.",
// 	},
// ];

{
	/* <div className="flex-column gap-6 mt-4 max-lg:px-3">
						<p className="">
							{content[0]?.introduction &&
								content[0]?.introduction?.split("\n")?.map((line, index) =>
									line.trim() !== "" ? (
										<span key={index} className="">
											{line}
										</span>
									) : (
										<br key={index} />
									)
								)}
						</p>

						<div className="flex-column gap-6">
							{content.slice(1).map((paragraph, idx) => {
								return (
									<div key={idx} className="flex-column gap-4">
										<h3 className="font-bold text-base">{paragraph?.label}</h3>

										<p className="">
											{paragraph?.body &&
												paragraph?.body
													.split("\n")
													.map((line, index) =>
														line.trim() !== "" ? (
															<span key={index}>{line}</span>
														) : (
															<br key={index} />
														)
													)}
										</p>
									</div>
								);
							})}
						</div>
					</div> */
}
