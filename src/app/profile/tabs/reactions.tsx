import CustomIcon from "@/components/reuseables/CustomIcon";
import AvatarWrapper from "@/components/ui/components/AvatarWrapper";
import {
	Dislike,
	DotsVertical,
	HeartFill,
	LoadMoreIcon,
} from "@/constants/icons";
import { truncateText } from "@/lib";
import { Link } from "react-router-dom";
import { PopoverComponent } from "@/components/ui/components/PopoverComponent";
import { useGetUserReactions } from "@/server/actions/profile/useProfile";
import { useInView } from "react-intersection-observer";
import { Fragment, useEffect } from "react";
import { ReactionSkeleton } from "@/components/fallback/SkeletonLoader";
import useEmptyState from "@/hooks/useEmptyState";
import useUser from "@/hooks/useUser";
import usePopoverActions from "@/hooks/usePopoverActions";

const popoverList = [
	{ label: "Change reaction", showLoader: true },
	{ label: "Make Invisible", showLoader: true },
];

function Reactions() {
	const { userInfo } = useUser();
	const { ref, inView } = useInView({
		threshold: 0.1,
		rootMargin: "100px",
	});

	const {
		data,
		fetchNextPage,
		hasNextPage,
		isFetchingNextPage,
		isLoading,
		isError,
		error,
	} = useGetUserReactions();

	useEffect(() => {
		const loadNextPage = async () => {
			if (inView && hasNextPage && !isFetchingNextPage) {
				await fetchNextPage();
			}
		};

		loadNextPage();
	}, [inView, fetchNextPage, hasNextPage, isFetchingNextPage]);

	const flattenedReactions =
		data?.pages?.flatMap((page: any) => page.data.data) || [];

	const { emptyState } = useEmptyState({
		data: flattenedReactions,
		isError,
		error,
		noResultTitle: "No reactions yet",
		noResultSubText: "Check back later for updates.",
	});

	const onClickHandlers: { [index: number]: () => any } = {
		0: () => null,
		1: () => null,
		2: () => null,
	};

	const { handleItemClick } = usePopoverActions({
		list: popoverList,
		onClickHandlers,
	});

	if (isLoading) {
		return (
			<div className="flex-column gap-1 mt-4">
				{Array.from({ length: 2 }).map((_, idx) => (
					<ReactionSkeleton key={idx} />
				))}
			</div>
		);
	}

	if (!flattenedReactions.length || isError) {
		return emptyState;
	}

	return (
		<>
			<ul className="flex-column gap-5">
				{data?.pages.map((page: any, pageIndex: number) => (
					<Fragment key={pageIndex}>
						{page.data.data.map((reaction: ReactionType) => {
							const isUserReaction = reaction.user_id === userInfo?.userId;

							return (
								<li
									key={reaction.id}
									className="flex-column gap-2.5 border-b border-border rounded-sm last:border-none"
								>
									<div className="inline-flex items-center gap-1.5 px-1 mb-1">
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

									<div className="grid grid-cols-[max-content_2fr_max-content] items-center gap-3 mb-1">
										<AvatarWrapper src={reaction?.channel_image} />

										<h3 className="">{reaction.article.title}</h3>

										{isUserReaction && (
											<PopoverComponent
												trigger={<CustomIcon icon={DotsVertical} />}
												list={popoverList}
												renderItem={(item, index) => (
													<li
														className="popover-item"
														onClick={() =>
															handleItemClick(index, item?.showLoader)
														}
													>
														{item.label}
													</li>
												)}
											/>
										)}
									</div>

									<div className="inline-block pr-1 my-1">
										{reaction.article.content
											? truncateText(reaction.article.content)
											: ""}
									</div>

									<Link
										to={`/explore/${reaction.article_id}`}
										className="link mr-2 ml-auto text-end text-sm"
									>
										Read More
									</Link>
								</li>
							);
						})}
					</Fragment>
				))}
			</ul>

			<div ref={ref} className="w-full py-3 flex justify-center">
				{isFetchingNextPage && <LoadMoreIcon className="size-6 animate-spin" />}
			</div>
		</>
	);
}

export default Reactions;
