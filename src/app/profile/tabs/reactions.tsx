import CustomIcon from "@/components/reuseables/CustomIcon";
import AvatarWrapper from "@/components/ui/components/AvatarWrapper";
import images from "@/constants/images";
import { DotsVertical, LikedIcon, LoadMoreIcon } from "@/constants/icons";
import { truncateText } from "@/lib";
import { Link } from "react-router-dom";
import { PopoverComponent } from "@/components/ui/components/PopoverComponent";
import { useGetUserReactions } from "@/server/actions/profile/useProfile";
import { useInView } from "react-intersection-observer";
import { Fragment, useEffect } from "react";
import { ReactionSkeleton } from "@/components/fallback/SkeletonLoader";
import useEmptyState from "@/hooks/useEmptyState";

const card = {
	title: "All The Single Ladies",
	body: "4 Things to never do as a single lady in your late 20 : When i hear alot of ladies talk about how men treat them badly because of some little things",
	image: images.post_1,
	avatar: "",
	created_at: "30 Aug 2024",
};
const popoverList = ["Change reaction", "Make Invisible", "Bookmark"];

function Reactions() {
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

	if (isLoading) {
		return (
			<div className="flex-column gap-3 mt-4">
				{Array.from({ length: 3 }).map((_, idx) => (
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
						{page.data.data.map((reaction: any) => (
							// Array.from({ length: 3 }).map((_, index) => (
							<li
								key={reaction.id || `${pageIndex}-${reaction.postId}`}
								className="flex-column gap-2.5 pb-3 border-b border-border rounded-sm last:border-none"
							>
								<p className="inline-flex items-center gap-1.5 px-1 mb-1">
									<CustomIcon icon={LikedIcon} className="size-5" />

									<span className="text-xs text-foreground-100 font-medium">
										{"Blessing liked this post"}
									</span>
								</p>

								<span className="grid grid-cols-[max-content_2fr_max-content] items-center gap-3 mb-1">
									<AvatarWrapper />

									<h3 className="">{card.title}</h3>

									<PopoverComponent
										trigger={<CustomIcon icon={DotsVertical} />}
										list={popoverList}
										renderItem={(item) => (
											<li className="popover-item">{item}</li>
										)}
									/>
								</span>

								<p className="inline-block pr-1 my-1">
									{card.body ? truncateText(card.body) : ""}
								</p>

								<Link
									to={"/explore/3"}
									className="link mr-2 ml-auto text-end text-sm"
								>
									Read More
								</Link>
							</li>
						))}
					</Fragment>
				))}
			</ul>

			<div ref={ref} className="w-full py-3 flex justify-center">
				{isFetchingNextPage && <LoadMoreIcon className="size-6 animate-spin" />}
			</div>

			{hasNextPage && (
				<button onClick={() => fetchNextPage()} disabled={isFetchingNextPage}>
					{isFetchingNextPage ? "Loading more..." : "Load More"}
				</button>
			)}
		</>
	);
}

export default Reactions;
