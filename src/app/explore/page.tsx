import { useAppDispatch } from "@/types";
import { PostSkeleton } from "@/components/fallback/SkeletonLoader";
import {
	useGetAllArticles,
	useGetAllChannels,
} from "@/server/actions/explore/useExplore";
import { useInView } from "react-intersection-observer";
import {
	Fragment,
	Suspense,
	useCallback,
	useContext,
	useEffect,
	useMemo,
} from "react";
import { parseAsString, useQueryState } from "nuqs";
import { useDebounce } from "@/hooks/useDebounce";
import { setPosts } from "@/redux/features/postSlice";
import { LoadMoreIcon } from "@/constants/icons";
import { debounce } from "lodash";
import { ScrollContext } from "@/layouts/DashboardLayout";
import Search from "@/components/reuseables/Search";
import useEmptyState from "@/hooks/useEmptyState";
import Post from "../_components/Post";
import { mockArticles, mockChannels } from "@/constants/data";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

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
		error,
	} = useGetAllArticles({ searchValue: debouncedSearch });
	const { data: channelsData } = useGetAllChannels();

	const flattenedArticles = useMemo(() => {
		const apiArticles =
			data?.pages.flatMap(
				(page: PaginatedResponse) => page?.data?.data ?? [],
			) ?? [];
		let articles: ArticleType[] = [];

		if (apiArticles.length > 0) {
			articles = apiArticles;
		} else if (isError || (!isLoading && (!data || apiArticles.length === 0))) {
			if (!debouncedSearch) {
				articles = mockArticles;
			} else {
				const query = debouncedSearch.toLowerCase();
				articles = mockArticles.filter(
					(art) =>
						art.title.toLowerCase().includes(query) ||
						art.caption.toLowerCase().includes(query) ||
						art.content.toLowerCase().includes(query) ||
						art.channel.name.toLowerCase().includes(query),
				);
			}
		}

		if (channelParam && channelParam !== "all") {
			articles = articles.filter(
				(art) => String(art.channel_id) === channelParam,
			);
		}

		return articles;
	}, [data, isError, isLoading, debouncedSearch, channelParam]);

	const availableChannels = useMemo(() => {
		const channelsMap = new Map<string, { id: number; name: string }>();
		const baseChannels =
			Array.isArray(channelsData) && channelsData.length > 0
				? channelsData
				: mockChannels;

		baseChannels.forEach((ch) =>
			channelsMap.set(String(ch.id), { id: ch.id, name: ch.name }),
		);
		mockArticles.forEach((art) => {
			if (art.channel?.id) {
				channelsMap.set(String(art.channel.id), {
					id: art.channel.id,
					name: art.channel.name,
				});
			}
		});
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

	const { emptyState } = useEmptyState({
		data: flattenedArticles,
		isError: isError && flattenedArticles.length === 0,
		error,
		noResultTitle: searchParam
			? `No results for "${searchParam}"`
			: activeChannelName
				? `No articles found in ${activeChannelName}`
				: "No articles found",
		noResultSubText: searchParam
			? "Try a different search term."
			: activeChannelName
				? "Try selecting another channel or viewing all channels."
				: "Check back later for new content.",
	});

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
		<div className="page-container">
			<div className="flex-column gap-6">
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
							<SelectTrigger className="w-full h-11 rounded-xl border border-input-100 bg-background px-4 py-2 text-sm text-foreground shadow-sm transition hover:border-foreground-100">
								<SelectValue placeholder="All channels" />
							</SelectTrigger>
							<SelectContent className="rounded-xl border border-border bg-background shadow-lg">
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

					<div className="flex items-center gap-2 overflow-x-auto pb-1 pt-1 scrollbar-none">
						<button
							type="button"
							onClick={() => setChannelParam(null)}
							className={cn(
								"whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-medium transition active:scale-95",
								!channelParam || channelParam === "all"
									? "bg-secondary text-secondary-foreground"
									: "bg-background-100 text-foreground-100 hover:text-foreground",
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
										"whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-medium transition active:scale-95",
										isSelected
											? "bg-secondary text-secondary-foreground"
											: "bg-background-100 text-foreground-100 hover:text-foreground",
									)}
								>
									{channel.name}
								</button>
							);
						})}
					</div>
				</div>

				{isLoading ? (
					<div className="flex-column gap-3 mt-2">
						{Array.from({ length: 3 }).map((_, idx) => (
							<PostSkeleton key={idx} />
						))}
					</div>
				) : flattenedArticles.length === 0 ? (
					emptyState
				) : (
					<>
						{data?.pages?.length &&
						(!channelParam || channelParam === "all") ? (
							data.pages.map((page: PaginatedResponse, pageIndex: number) => (
								<Fragment key={pageIndex}>
									<ul className="flex-column gap-6 lg:gap-8">
										{page?.data?.data?.map((article: ArticleType) => (
											<Post key={article.id} post={article} />
										))}
									</ul>
								</Fragment>
							))
						) : (
							<ul className="flex-column gap-6 lg:gap-8">
								{flattenedArticles.map((article: ArticleType) => (
									<Post key={article.id} post={article} />
								))}
							</ul>
						)}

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
