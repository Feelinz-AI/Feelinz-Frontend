import Search from "@/components/reuseables/Search";
import { PostSkeleton } from "@/components/fallback/SkeletonLoader";
import Post from "../_components/Post";
import { useGetAllArticles } from "@/server/actions/explore/useExplore";
import { useInView } from "react-intersection-observer";
import { useEffect } from "react";
import { LoadMoreIcon } from "@/constants/icons";
// import useEmptyState from "@/hooks/useEmptyState";

function Explore() {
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
		// isError,
		// error,
	} = useGetAllArticles();
	console.log("DATA", data);

	useEffect(() => {
		const loadNextPage = async () => {
			if (inView && hasNextPage && !isFetchingNextPage) {
				await fetchNextPage();
			}
		};

		loadNextPage();
	}, [inView, fetchNextPage, hasNextPage, isFetchingNextPage]);

	// @ts-ignore
	// const { emptyState } = useEmptyState({
	// 	data,
	// 	isError,
	// 	error,
	// });

	return (
		<div className="flex-column gap-4 page-container">
			<Search disabled={isLoading} onChange={() => null} />

			{isLoading ? (
				<div className="flex-column gap-3 mt-4">
					{Array.from({ length: 3 }).map((_, idx) => (
						<PostSkeleton key={idx} />
					))}
				</div>
			) : (
				<>
					<ul className="mt-4 flex-column gap-6 lg:gap-8">
						{Array.from({ length: 4 }).map((_, idx) => (
							<Post key={idx} />
						))}
					</ul>

					<div ref={ref} className="w-full py-3 flex justify-center">
						{isFetchingNextPage && (
							<LoadMoreIcon className="size-6 animate-spin" />
						)}
					</div>

					{hasNextPage && (
						<button
							onClick={() => fetchNextPage()}
							disabled={isFetchingNextPage}
						>
							{isFetchingNextPage ? "Loading more..." : "Load More"}
						</button>
					)}
				</>
			)}
		</div>
	);
}

export default Explore;
