import {
	useInfiniteQuery,
	useMutation,
	useQuery,
	useQueryClient,
} from "@tanstack/react-query";
import { exploreApi } from ".";
import { showToast } from "@/lib/utils";

// QUERIES ----------------------------------------------------------------
export const useGetAllArticles = ({ searchValue }: { searchValue: string }) => {
	return useInfiniteQuery<any, Error, any>({
		queryKey: ["articles", "infinite", searchValue],
		queryFn: ({ pageParam = 1 }) =>
			exploreApi.getAllArticles({
				page: pageParam as number,
				query: searchValue,
			}),
		getNextPageParam: (lastPage: PaginatedResponse) => {
			const currentPage = lastPage.data.current_page;
			const lastPageNumber = lastPage.data.last_page;

			if (currentPage < lastPageNumber) {
				return currentPage + 1;
			}
			return undefined;
		},
		getPreviousPageParam: (firstPage: PaginatedResponse) => {
			const currentPage = firstPage.data.current_page;
			if (currentPage > 1) {
				// Prevent going below page 1
				return currentPage - 1;
			}
			return undefined;
		},
		initialPageParam: 1,
		// placeholderData: keepPreviousData, // Maintain previous data while fetching new pages
		refetchOnWindowFocus: false,
		staleTime: 5 * 60 * 1000, // Cache for 5 minutes
		retry: 2, // Retry failed requests twice
	});
};

export const useGetArticleById = (article_id: string) => {
	return useQuery({
		queryKey: ["articles", article_id],
		queryFn: () => exploreApi.getArticleById({ article_id }),
		enabled: !!article_id,
		select: (data) => {
			return data.data;
		},
	});
};

// MUTATIONS
export const useReactToArticle = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (data: ReactToArticleParams) => exploreApi.reactToArticle(data),
		onError: (error) => {
			const message = error?.message || "Something went wrong";
			showToast("error", message);
			console.error("[React to article error]", error, message);
		},
		onSuccess: (data) => {
			queryClient.invalidateQueries({
				queryKey: ["articles", data.article_id],
			});
			queryClient.invalidateQueries({
				queryKey: ["articles", "infinite"],
			});
			queryClient.invalidateQueries({ queryKey: ["userReactions"] });
		},

		// @ts-ignore
		onSettled(data, error, variables, context) {
			// queryClient.invalidateQueries({ queryKey: ["articles"] });
		},
		// @ts-ignore
		onMutate(variables) {},
	});
};

export const useBookmarkArticle = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (data: BookmarkArticleParams) =>
			exploreApi.bookmarkArticle(data),
		onError: (error, variables) => {
			const type = variables.type;
			const message =
				error?.message ||
				`Error ${
					type === "bookmark" ? "adding to" : "removing from"
				} bookmarks`;
			console.error("[Bookmark article error]", error, message);
		},
		// @ts-ignore
		onSuccess: (data, variables, context) => {
			console.log("[Bookmark article data]", data);
			queryClient.invalidateQueries({
				queryKey: ["articles", variables.article_id],
			});
			queryClient.invalidateQueries({ queryKey: ["userBookmarks"] });
		},
	});
};

export const useSubscribeToChannel = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (data: SubscribeToChannelParams) =>
			exploreApi.subscribeToChannel(data),
		onError: (error, variables) => {
			const type = variables.type;
			const message =
				error?.message ||
				`Error ${
					type === "subscribe" ? "subscribing to" : "unsubscribing from"
				} bookmarks`;
			console.error("[Subscribe to channel error]", error, message);
		},
		// @ts-ignore
		onSuccess: (data, variables, context) => {
			console.log("[Subscribe to channel data]", data);
			queryClient.invalidateQueries({
				queryKey: ["articles"],
			});
		},
	});
};

export const useDeleteArticle = () => {
	return useMutation({
		mutationFn: (data: { article_id: string }) =>
			exploreApi.deleteArticle(data),
		onError: (error) => {
			console.error("[Delete article error]", error);
			const message = error?.message || "Something went wrong";
			showToast("error", message);
		},
		onSuccess: (data) => {
			const queryClient = useQueryClient();
			console.log("[Delete article data]", data);
			queryClient.invalidateQueries({ queryKey: ["articles"] });
		},
	});
};
