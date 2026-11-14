import { PostSkeleton } from "@/components/fallback/SkeletonLoader";
import { debounce } from "lodash";
import { useEffect, useMemo, useState } from "react";
import { useInView } from "react-intersection-observer";
import { useGetAllBookmarks } from "@/server/actions/utils/useUtils";
import { LoadMoreIcon } from "@/constants/icons";
import BackArrow from "@/components/reuseables/BackArrow";
import useEmptyState from "@/hooks/useEmptyState";
import Post from "@/app/_components/Post";
// import { getStoredBookmarks } from "@/constants/data";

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

	// const [storedBookmarks, setStoredBookmarks] = useState(() =>
	// 	getStoredBookmarks(),
	// );

	// useEffect(() => {
	// 	const handleBookmarksUpdate = () => {
	// 		setStoredBookmarks(getStoredBookmarks());
	// 	};
	// 	window.addEventListener("feelinz_bookmarks_updated", handleBookmarksUpdate);
	// 	return () =>
	// 		window.removeEventListener(
	// 			"feelinz_bookmarks_updated",
	// 			handleBookmarksUpdate,
	// 		);
	// }, []);

	// const bookmarksList = useMemo(() => {
	// 	const apiBookmarks =
	// 		data?.pages.flatMap(
	// 			(page: any) => page.data?.data ?? page.data ?? [],
	// 		) ?? [];

	// 	if (apiBookmarks.length > 0) {
	// 		return apiBookmarks;
	// 	}

	// 	if (isError || (!isLoading && (!data || apiBookmarks.length === 0))) {
	// 		return storedBookmarks;
	// 	}

	// 	return [];
	// }, [data, isError, isLoading, storedBookmarks]);

	const bookmarksList = useMemo(() => {
		return (
			data?.pages.flatMap(
				(page: PaginatedResponse) =>
					page.data?.data ?? (page.data as unknown as ArticleType[]) ?? [],
			) ?? []
		);
	}, [data]);

	const debouncedFetchNextPage = useMemo(
		() => debounce(fetchNextPage, 300),
		[fetchNextPage],
	);

	useEffect(() => {
		if (inView && hasNextPage && !isFetchingNextPage) {
			debouncedFetchNextPage();
		}
	}, [inView, hasNextPage, isFetchingNextPage, debouncedFetchNextPage]);

	// const isUsingFallback =
	// 	!isLoading &&
	// 	bookmarksList.length > 0 &&
	// 	(isError ||
	// 		!data ||
	// 		data.pages.flatMap((p: any) => p.data?.data ?? p.data ?? []).length ===
	// 			0);

	const { emptyState } = useEmptyState({
		data: bookmarksList,
		// isError: isUsingFallback ? false : isError,
		isError,
		error,
		noResultTitle: "No Bookmarks",
		noResultSubText: "You haven't bookmarked any article yet",
	});

	return (
		<section className="flex-column gap-6 md:gap-8 page-container max-w-2xl lg:max-w-3xl mx-auto w-full">
			<div className="grid grid-cols-[max-content,_1fr] gap-4 sm:gap-5 items-center">
				<BackArrow />
				<h2 className="text-xl sm:text-2xl font-bold tracking-tight text-center md:-ml-8">
					Bookmarks
				</h2>
			</div>

			{isLoading ? (
				<div className="flex-column gap-3 mt-4">
					{Array.from({ length: 3 }).map((_, idx) => (
						<PostSkeleton key={idx} />
					))}
				</div>
			) : bookmarksList.length === 0 ? (
				emptyState
			) : (
				<>
					<ul className="mt-2 flex-column gap-6 lg:gap-8 w-full">
						{bookmarksList.map((post: any) => (
							<Post post={post} key={post.id} />
						))}
					</ul>

					<div ref={ref}>
						{isFetchingNextPage && (
							<div className="w-full py-3 flex justify-center">
								<LoadMoreIcon className="size-6 animate-spin" />
							</div>
						)}
					</div>
				</>
			)}
		</section>
	);
};

export default Bookmarks;
