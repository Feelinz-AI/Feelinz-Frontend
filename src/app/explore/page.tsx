import { PostSkeleton } from "@/components/fallback/SkeletonLoader";
import { useGetAllArticles } from "@/server/actions/explore/useExplore";
import { useInView } from "react-intersection-observer";
import { Fragment, useEffect, useMemo, useState } from "react";
import { LoadMoreIcon } from "@/constants/icons";
import Search from "@/components/reuseables/Search";
import useEmptyState from "@/hooks/useEmptyState";
import Post from "../_components/Post";

function Explore() {
	const { ref, inView } = useInView({
		threshold: 0.1,
		rootMargin: "200px",
	});
	const [searchValue, setSearchValue] = useState("");

	const {
		data,
		fetchNextPage,
		hasNextPage,
		isFetchingNextPage,
		isLoading,
		isError,
		error,
	} = useGetAllArticles({ searchValue });

	const flattenedArticles = useMemo(
		() => data?.pages.flatMap((page: any) => page.data.data) || [],
		[data]
	);

	useEffect(() => {
		const loadNextPage = async () => {
			if (inView && hasNextPage && !isFetchingNextPage) {
				await fetchNextPage();
			}
		};

		loadNextPage();
	}, [inView, fetchNextPage, hasNextPage, isFetchingNextPage]);

	console.log("DATA", data, flattenedArticles);

	const { emptyState } = useEmptyState({
		data: flattenedArticles,
		isError,
		error,
		noResultTitle: searchValue
			? `No results for "${searchValue}"`
			: "No articles found",
		noResultSubText: searchValue
			? "Try a different search term."
			: "Check back later for new content.",
	});

	return (
		<div className="page-container">
			<div className="flex-column gap-4">
				<Search
					disabled={isLoading}
					onChange={(value) => setSearchValue(value as string)}
				/>

				{isLoading ? (
					<div className="flex-column gap-3 mt-4">
						{Array.from({ length: 3 }).map((_, idx) => (
							<PostSkeleton key={idx} />
						))}
					</div>
				) : (
					// ) : isError ? (
					// 	emptyState
					// ) : flattenedArticles.length === 0 ? (
					// 	emptyState
					<>
						{/* {data?.pages.map((page: any, pageIndex: number) => (
						<Fragment key={pageIndex}>
							<ul className="mt-4 flex-column gap-6 lg:gap-8">
								{page.data.data.map((explore: any) => (
									// {Array.from({ length: 4 }).map((_, idx) => (
									<Post key={explore?.id || `${pageIndex}-${explore.postId}`} />
								))}
							</ul>
						</Fragment>
					))} */}

						<ul className="mt-4 flex-column gap-6 lg:gap-8">
							{Array.from({ length: 4 }).map((_, idx) => (
								<Post key={idx} />
							))}
						</ul>

						{isFetchingNextPage && (
							<div ref={ref} className="w-full py-3 flex justify-center">
								<LoadMoreIcon className="size-6 animate-spin" />
							</div>
						)}
					</>
				)}
			</div>
		</div>
	);
}

export default Explore;
