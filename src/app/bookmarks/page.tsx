import { PostSkeleton } from "@/components/fallback/SkeletonLoader";
import BackArrow from "@/components/reuseables/BackArrow";
import { Fragment, useEffect, useMemo } from "react";
import { useInView } from "react-intersection-observer";
import { useGetAllBookmarks } from "@/server/actions/utils/useUtils";
import { LoadMoreIcon } from "@/constants/icons";
import useEmptyState from "@/hooks/useEmptyState";
import { debounce } from "lodash";
import BookmarkPost from "./BookmarkPost";

const Bookmarks = () => {
	const { ref, inView } = useInView({
		threshold: 0.1,
		rootMargin: "200px",
	});

	const {
		data,
		fetchNextPage,
		hasNextPage,
		isFetchingNextPage,
		isLoading,
		isError,
		error,
	} = useGetAllBookmarks();

	const flattenedArticles = useMemo(
		() => data?.pages.flatMap((page: any) => page.data) || [],
		[data]
	);

	const debouncedFetchNextPage = useMemo(
		() => debounce(fetchNextPage, 300),
		[fetchNextPage]
	);

	useEffect(() => {
		if (inView && hasNextPage && !isFetchingNextPage) {
			debouncedFetchNextPage();
		}
	}, [inView, hasNextPage, isFetchingNextPage, debouncedFetchNextPage]);

	const { emptyState } = useEmptyState({
		data: flattenedArticles,
		isError,
		error,
		noResultTitle: "No Bookmarks",
		noResultSubText: "You haven't bookmarked any article yet",
	});

	console.log("PAGES", data, flattenedArticles);

	return (
		<>
			<section className="flex-column gap-8 md:gap-12 page-container">
				<div className="hidden sm:grid grid-cols-[max-content,_1fr] gap-5 items-center">
					<BackArrow />

					<h2 className="text-center">Bookmarks</h2>
				</div>

				{isLoading ? (
					<div className="flex-column gap-3 mt-4">
						{Array.from({ length: 3 }).map((_, idx) => (
							<PostSkeleton key={idx} />
						))}
					</div>
				) : isError ? (
					emptyState
				) : flattenedArticles.length === 0 ? (
					emptyState
				) : (
					<>
						{data?.pages?.map((page: any, pageIndex: number) => (
							<Fragment key={pageIndex}>
								<ul className="mt-4 flex-column gap-6 lg:gap-8">
									{page?.data?.map((post: any) => {
										console.log("POST", post);

										return <BookmarkPost post={post} key={post.id} />;
									})}
								</ul>
							</Fragment>
						))}

						{isFetchingNextPage && (
							<div ref={ref} className="w-full py-3 flex justify-center">
								<LoadMoreIcon className="size-6 animate-spin" />
							</div>
						)}
					</>
				)}
			</section>
		</>
	);
};

export default Bookmarks;
