import { useAppDispatch } from "@/types";
import { PostSkeleton } from "@/components/fallback/SkeletonLoader";
import { useGetAllArticles } from "@/server/actions/explore/useExplore";
import { useInView } from "react-intersection-observer";
import {
	Fragment,
	useCallback,
	useContext,
	useEffect,
	useMemo,
	useState,
} from "react";
import { setPosts } from "@/redux/features/postSlice";
import { LoadMoreIcon } from "@/constants/icons";
import { debounce } from "lodash";
import { ScrollContext } from "@/layouts/DashboardLayout";
import Search from "@/components/reuseables/Search";
import useEmptyState from "@/hooks/useEmptyState";
import Post from "../_components/Post";

function Explore() {
	const dispatch = useAppDispatch();
	const { ref, inView } = useInView({
		threshold: 0.1,
		rootMargin: "200px",
	});
	const [searchValue, setSearchValue] = useState("");
	const { scrollRef } = useContext(ScrollContext);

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
		() => data?.pages.flatMap((page: any) => page.data.data) ?? [],
		[data]
	);

	useEffect(() => {
		if (inView && hasNextPage && !isFetchingNextPage) {
			fetchNextPage().catch(console.error);
		}
	}, [inView, fetchNextPage, hasNextPage, isFetchingNextPage]);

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

	useEffect(() => {
		dispatch(setPosts(flattenedArticles));
	}, [flattenedArticles]);

	const saveScrollPosition = useCallback(
		debounce(() => {
			if (scrollRef.current) {
				sessionStorage.setItem(
					"exploreScrollPosition",
					String(scrollRef.current.scrollTop)
				);
			}
		}, 200),
		[]
	);

	useEffect(() => {
		const container = scrollRef.current;
		if (container) {
			container.addEventListener("scroll", saveScrollPosition);
			return () => {
				container.removeEventListener("scroll", saveScrollPosition);
				saveScrollPosition.flush(); // Save final position
			};
		}
	}, [saveScrollPosition, scrollRef]);

	// Restore scroll position after content is loaded
	useEffect(() => {
		if (
			!isLoading &&
			flattenedArticles.length > 0 &&
			// location.pathname === "/explore" &&
			scrollRef.current
		) {
			const scrollY = sessionStorage.getItem("exploreScrollPosition");
			if (scrollY) {
				scrollRef.current.scrollTo({
					top: parseInt(scrollY),
					behavior: "smooth",
				});
			}
		}
	}, [isLoading, flattenedArticles, location.pathname, scrollRef]);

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
				) : isError ? (
					emptyState
				) : flattenedArticles.length === 0 ? (
					emptyState
				) : (
					<>
						{data?.pages.map((page: any, pageIndex: number) => (
							<Fragment key={pageIndex}>
								<ul className="mt-4 flex-column gap-6 lg:gap-8">
									{page.data.data.map((article: ArticleType) => (
										<Post key={article.id} post={article} />
									))}
								</ul>
							</Fragment>
						))}

						<div ref={ref}>
							{isFetchingNextPage && (
								<div className="w-full py-3 flex justify-center">
									<LoadMoreIcon className="size-6 animate-spin" />
								</div>
							)}
						</div>
					</>
				)}
			</div>
		</div>
	);
}

export default Explore;
