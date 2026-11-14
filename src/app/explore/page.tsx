import { useAppDispatch } from "@/types";
import { PostSkeleton } from "@/components/fallback/SkeletonLoader";
import {
	useGetAllArticles,
	useGetAllChannels,
} from "@/server/actions/explore/useExplore";
import { useInView } from "react-intersection-observer";
import { Suspense, useCallback, useContext, useEffect, useMemo } from "react";
import { parseAsString, useQueryState } from "nuqs";
import { useDebounce } from "@/hooks/useDebounce";
import { setPosts } from "@/redux/features/postSlice";
import { DocumentIcon, LoadMoreIcon } from "@/constants/icons";
import { debounce } from "lodash";
import { ScrollContext } from "@/components/layouts/DashboardLayout";
import { mockArticles, mockChannels } from "@/constants/data";
// import { mockArticles, mockChannels } from "@/constants/data";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import Search from "@/components/reuseables/Search";
import Post from "../_components/Post";

function ExploreContent() {
	const dispatch = useAppDispatch();
	const { ref, inView } = useInView({
		threshold: 0.1,
		rootMargin: "200px",
	});
	const [searchParam, setSearchParam] = useQueryState(
		"search",
		parseAsString.withDefault("").withOptions({ shallow: true }),
	);
	const [channelParam, setChannelParam] = useQueryState(
		"channel",
		parseAsString.withDefault("all").withOptions({ shallow: true }),
	);
	const debouncedSearch = useDebounce(searchParam, 500);
	const { scrollRef } = useContext(ScrollContext);

	const {
		data,
		fetchNextPage,
		hasNextPage,
		isFetchingNextPage,
		isLoading,
		isError,
		refetch,
	} = useGetAllArticles({ searchValue: debouncedSearch });
	const { data: channelsData } = useGetAllChannels();

	const flattenedArticles = useMemo(() => {
		const apiArticles =
			data?.pages.flatMap(
				(page: GetAllArticlesResponse) => page?.data?.data ?? [],
			) ?? [];

		const seenIds = new Set<string | number>();
		let articles: ArticleType[] = [];
		for (const article of apiArticles) {
			if (article?.id == null || seenIds.has(article.id)) continue;
			seenIds.add(article.id);
			articles.push(article);
		}

		// if (apiArticles.length > 0) {
		// 	articles = apiArticles;
		// } else if (isError || (!isLoading && (!data || apiArticles.length === 0))) {
		// 	if (!debouncedSearch) {
		// 		articles = mockArticles;
		// 	} else {
		// 		const query = debouncedSearch.toLowerCase();
		// 		articles = mockArticles.filter(
		// 			(art) =>
		// 				art.title.toLowerCase().includes(query) ||
		// 				art.caption.toLowerCase().includes(query) ||
		// 				art.content.toLowerCase().includes(query) ||
		// 				art.channel.name.toLowerCase().includes(query),
		// 		);
		// 	}
		// }

		if (channelParam && channelParam !== "all") {
			articles = articles.filter(
				(art) => String(art.channel_id) === channelParam,
			);
		}

		return articles;
	}, [data, channelParam]);

	const availableChannels = useMemo(() => {
		const channelsMap = new Map<string, { id: number; name: string }>();
		const baseChannels =
			Array.isArray(channelsData) && channelsData.length > 0
				? channelsData
				: [];

		baseChannels.forEach((ch) =>
			channelsMap.set(String(ch.id), { id: ch.id, name: ch.name }),
		);
		// mockArticles.forEach((art) => {
		// 	if (art.channel?.id) {
		// 		channelsMap.set(String(art.channel.id), {
		// 			id: art.channel.id,
		// 			name: art.channel.name,
		// 		});
		// 	}
		// });
		return Array.from(channelsMap.values());
	}, [channelsData]);

	useEffect(() => {
		if (inView && hasNextPage && !isFetchingNextPage) {
			fetchNextPage().catch(console.error);
		}
	}, [inView, fetchNextPage, hasNextPage, isFetchingNextPage]);

	const activeChannelName = useMemo(() => {
		if (!channelParam || channelParam === "all") return null;
		return availableChannels.find((ch) => String(ch.id) === channelParam)?.name;
	}, [channelParam, availableChannels]);

	useEffect(() => {
		dispatch(setPosts(flattenedArticles));
	}, [flattenedArticles, dispatch]);

	const saveScrollPosition = useCallback(
		debounce(() => {
			if (scrollRef.current) {
				sessionStorage.setItem(
					"exploreScrollPosition",
					String(scrollRef.current.scrollTop),
				);
			}
		}, 200),
		[],
	);

	useEffect(() => {
		const container = scrollRef.current;
		if (container) {
			container.addEventListener("scroll", saveScrollPosition);
			return () => {
				container.removeEventListener("scroll", saveScrollPosition);
				saveScrollPosition.flush();
			};
		}
	}, [saveScrollPosition, scrollRef]);

	useEffect(() => {
		if (!isLoading && flattenedArticles.length > 0 && scrollRef.current) {
			const scrollY = sessionStorage.getItem("exploreScrollPosition");
			if (scrollY) {
				scrollRef.current.scrollTo({
					top: parseInt(scrollY),
					behavior: "smooth",
				});
			}
		}
	}, [isLoading, flattenedArticles, scrollRef]);

	return (
		<div className="page-container w-full">
			<div className="flex-column gap-5 sm:gap-6 w-full">
				<div className="flex-column items-center gap-1.5 pt-2 text-center">
					<h2 className="">Explore</h2>
					<p className="text-sm sm:text-base text-foreground-100">
						A little more perspective.
					</p>
				</div>

				<div className="flex-column gap-3.5">
					<Search
						disabled={isLoading}
						value={searchParam}
						containerStyles="!hidden"
						onChange={(value) => setSearchParam(value || null)}
					/>

					<div className="flex-column gap-2">
						<label className="text-xs sm:text-sm font-medium text-foreground-100">
							Your reading room
						</label>

						<Select
							value={channelParam || "all"}
							onValueChange={(val) =>
								setChannelParam(val === "all" ? null : val)
							}
						>
							<SelectTrigger className="w-full h-11 rounded-xl border border-input-100 bg-background px-4 py-2 text-sm text-foreground shadow-xs transition hover:border-foreground-100 focus:ring-1 focus:ring-gray-600">
								<SelectValue placeholder="All channels" />
							</SelectTrigger>
							<SelectContent className="rounded-xl border border-border bg-background shadow-lg max-h-60 overflow-y-auto">
								<SelectItem
									value="all"
									className="cursor-pointer py-2 font-medium"
								>
									All channels
								</SelectItem>
								{availableChannels.map((channel) => (
									<SelectItem
										key={channel.id}
										value={String(channel.id)}
										className="cursor-pointer py-2"
									>
										{channel.name}
									</SelectItem>
								))}
							</SelectContent>
						</Select>

						<div className="row-flex-btwn px-1 pt-1 text-xs text-foreground-100">
							<span>
								{flattenedArticles.length}{" "}
								{flattenedArticles.length === 1 ? "piece" : "pieces"}
							</span>
							<span>{availableChannels.length} channels</span>
						</div>
					</div>

					<div className="w-full overflow-hidden">
						<div className="flex items-center gap-2 overflow-x-auto sm:flex-wrap pb-1.5 pt-1 px-0.5 remove-scrollbar touch-pan-x scroll-smooth">
							<button
								type="button"
								onClick={() => setChannelParam(null)}
								className={cn(
									"shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-medium transition active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30",
									!channelParam || channelParam === "all"
										? "bg-secondary text-secondary-foreground shadow-xs"
										: "bg-background-100 text-foreground-100 hover:text-foreground hover:bg-background-200",
								)}
							>
								All
							</button>
							{availableChannels.map((channel) => {
								const isSelected = channelParam === String(channel.id);
								return (
									<button
										key={channel.id}
										type="button"
										onClick={() =>
											setChannelParam(isSelected ? null : String(channel.id))
										}
										className={cn(
											"shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-medium transition active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30",
											isSelected
												? "bg-secondary text-secondary-foreground shadow-xs"
												: "bg-background-100 text-foreground-100 hover:text-foreground hover:bg-background-200",
										)}
									>
										{channel.name}
									</button>
								);
							})}
						</div>
					</div>
				</div>

				{isLoading ? (
					<div className="flex-column gap-3 mt-2">
						{Array.from({ length: 3 }).map((_, idx) => (
							<PostSkeleton key={idx} />
						))}
					</div>
				) : flattenedArticles.length === 0 ? (
					<div className="w-full py-12 sm:py-16 px-4 flex flex-col items-center justify-center text-center">
						<div className="size-14 sm:size-16 rounded-full bg-background-100 flex items-center justify-center text-foreground-100 mb-4 shadow-xs">
							<DocumentIcon className="size-7 sm:size-8" />
						</div>
						<h3 className="text-base sm:text-lg font-semibold text-foreground tracking-tight mb-1.5">
							{searchParam
								? `No results for "${searchParam}"`
								: activeChannelName
									? `No articles found in ${activeChannelName}`
									: "Your reading room is quiet"}
						</h3>
						<p className="text-xs sm:text-sm text-foreground-100 max-w-xs sm:max-w-sm leading-relaxed mb-6">
							{searchParam
								? "Try adjusting your search terms or exploring other topics."
								: activeChannelName
									? "There are currently no articles in this channel. Try browsing all channels."
									: "No articles are available at the moment. Check back soon for fresh perspectives."}
						</p>
						{searchParam || (channelParam && channelParam !== "all") ? (
							<Button
								type="button"
								variant="outline"
								onClick={() => {
									setSearchParam(null);
									setChannelParam(null);
								}}
								className="rounded-full px-5"
							>
								{channelParam && channelParam !== "all"
									? "View all channels"
									: "Clear search"}
							</Button>
						) : (
							<Button
								type="button"
								variant="outline"
								onClick={() => refetch()}
								className="rounded-full px-5"
							>
								Refresh
							</Button>
						)}
					</div>
				) : (
					<>
						<ul className="flex-column gap-6 lg:gap-8 w-full">
							{flattenedArticles.map((article: ArticleType) => (
								<Post key={article.id} post={article} />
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
			</div>
		</div>
	);
}

function Explore() {
	return (
		<Suspense fallback={<div className="page-container" />}>
			<ExploreContent />
		</Suspense>
	);
}

export default Explore;
