import CustomIcon from "@/components/reuseables/CustomIcon";
import AvatarWrapper from "@/components/ui/components/AvatarWrapper";
import { Dislike, HeartFill, LoadMoreIcon } from "@/constants/icons";
import { truncateText } from "@/lib";
import { Link, useParams } from "react-router-dom";
import {
	useGetUserReactions,
	useMakeReactionInvisible,
} from "@/server/actions/profile/useProfile";
import { useInView } from "react-intersection-observer";
import { useEffect, useState } from "react";
import { ReactionSkeleton } from "@/components/fallback/SkeletonLoader";
import useEmptyState from "@/hooks/useEmptyState";
import useUser from "@/hooks/useUser";
import ReactionActions from "./ReactionActions";
import {
	getHiddenReactionIds,
	// mockUserReactions,
	toggleHideReaction,
} from "@/constants/data";
import { showToast } from "@/lib/utils";

function Reactions({ isMyProfile }: { isMyProfile: boolean }) {
	const { userInfo } = useUser();
	const { user_id } = useParams<{ user_id?: string }>();
	const { ref, inView } = useInView({
		threshold: 0.1,
		rootMargin: "100px",
	});

	const [hiddenIds, setHiddenIds] = useState<string[]>(() =>
		getHiddenReactionIds(),
	);

	useEffect(() => {
		const handleUpdate = () => {
			setHiddenIds(getHiddenReactionIds());
		};
		window.addEventListener("feelinz_reactions_updated", handleUpdate);
		return () =>
			window.removeEventListener("feelinz_reactions_updated", handleUpdate);
	}, []);

	const { mutateAsync: makeReactionInvisible } = useMakeReactionInvisible();

	const handleToggleHide = async (reactionId: string) => {
		const isNowHidden = toggleHideReaction(reactionId);
		try {
			await makeReactionInvisible({ reaction_id: reactionId });
		} catch {
			// local fallback
		}
		showToast(
			"info",
			isNowHidden
				? "Reaction hidden from public views"
				: "Reaction is now visible on public views",
		);
	};

	const {
		data,
		fetchNextPage,
		hasNextPage,
		isFetchingNextPage,
		isLoading,
		isError,
		error,
	} = useGetUserReactions(user_id);

	useEffect(() => {
		const loadNextPage = async () => {
			if (inView && hasNextPage && !isFetchingNextPage) {
				await fetchNextPage();
			}
		};

		loadNextPage();
	}, [inView, fetchNextPage, hasNextPage, isFetchingNextPage]);

	const apiReactions: ReactionType[] =
		data?.pages?.flatMap(
			(page: { data?: { data?: ReactionType[] } }) => page?.data?.data || [],
		) || [];

	// const flattenedReactions =
	// 	apiReactions.length > 0
	// 		? apiReactions
	// 		: isMyProfile || !user_id
	// 			? mockUserReactions
	// 			: [];

	const flattenedReactions = apiReactions;

	const { emptyState } = useEmptyState({
		data: flattenedReactions,
		isError: isError && flattenedReactions.length === 0,
		error,
		noResultTitle: "No reactions yet",
		noResultSubText: isMyProfile
			? "As you react to posts, your activity will be displayed here."
			: "Check back later for updates.",
	});

	if (isLoading && flattenedReactions.length === 0) {
		return (
			<div className="flex-column gap-1 mt-4">
				{Array.from({ length: 2 }).map((_, idx) => (
					<ReactionSkeleton key={idx} />
				))}
			</div>
		);
	}

	if (
		!flattenedReactions.length ||
		(isError && flattenedReactions.length === 0)
	) {
		return emptyState;
	}

	return (
		<>
			<ul className="flex-column gap-5">
				{flattenedReactions.map((reaction: ReactionType) => {
					const isUserReaction =
						isMyProfile || !user_id || reaction.user_id === userInfo?.id;
					const isHidden =
						hiddenIds.includes(reaction.id) || Boolean(reaction.is_hidden);

					return (
						<li
							key={reaction.id}
							className="flex-column gap-2.5 border-b border-border rounded-sm pb-2.5 last:pb-1 last:border-none"
						>
							<div className="inline-flex items-center justify-between px-1 mb-1 w-full">
								<div className="inline-flex items-center gap-1.5">
									<CustomIcon
										icon={reaction.type === "like" ? HeartFill : Dislike}
										className="size-5"
									/>

									<span className="text-xs text-foreground-100 font-medium">
										{`${
											isUserReaction
												? "You"
												: reaction.user.first_name || "Unknown"
										} ${
											reaction.type === "unlike" ? "disliked" : "liked"
										} this post`}
									</span>
								</div>

								{isHidden && (
									<span className="text-[11px] font-medium text-warning px-2 py-0.5 rounded bg-warning-bg/60 border border-warning-border/40">
										Hidden from public
									</span>
								)}
							</div>

							<div className="grid grid-cols-[max-content_2fr_max-content] items-center gap-3 mb-1">
								<AvatarWrapper src={reaction?.channel_image} />

								<h3 className="">{reaction.article.title}</h3>

								{isUserReaction && (
									<ReactionActions
										reaction={reaction}
										isHidden={isHidden}
										onToggleHide={() => handleToggleHide(reaction.id)}
									/>
								)}
							</div>

							<div className="inline-block pr-1 my-1">
								{reaction.article?.caption
									? reaction.article?.caption
									: truncateText(reaction.article?.content || "")}
							</div>

							<div className="flex items-center justify-between pr-1 my-1">
								{isUserReaction ? (
									<button
										type="button"
										onClick={() => handleToggleHide(reaction.id)}
										className="text-xs text-foreground-100 hover:text-foreground font-medium underline underline-offset-4 transition cursor-pointer"
									>
										{isHidden ? "Show in public" : "Hide from public"}
									</button>
								) : (
									<div />
								)}

								<Link
									to={`/explore/${reaction.article_id}`}
									className="link text-end text-sm"
								>
									Read More
								</Link>
							</div>
						</li>
					);
				})}
			</ul>

			<div ref={ref} className="w-full py-3 flex justify-center">
				{isFetchingNextPage && <LoadMoreIcon className="size-6 animate-spin" />}
			</div>
		</>
	);
}

export default Reactions;
