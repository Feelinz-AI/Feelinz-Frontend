import {
	keepPreviousData,
	useInfiniteQuery,
	useMutation,
	useQuery,
	useQueryClient,
} from "@tanstack/react-query";
import { exploreApi } from ".";
import { showToast } from "@/lib/utils";
import { useAppDispatch } from "@/types";

// QUERIES ----------------------------------------------------------------
export const useGetAllArticles = () => {
	return useInfiniteQuery<
		PaginatedResponse,
		Error,
		PaginatedResponse,
		["articles", "infinite"],
		number
	>({
		queryKey: ["articles", "infinite"],
		queryFn: ({ pageParam = 1 }) =>
			exploreApi.getAllArticles({ page: pageParam as number }),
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
		placeholderData: keepPreviousData, // Maintain previous data while fetching new pages
		refetchOnWindowFocus: false,
	});
};

export const useGetArticleById = (article_id: string) => {
	return useQuery({
		queryKey: ["articles", article_id],
		queryFn: () => exploreApi.getArticleById({ article_id }),
		enabled: !!article_id,
	});
};

// MUTATIONS
export const useReactToArticle = () => {
	const queryClient = useQueryClient();
	// @ts-ignore
	const dispatch = useAppDispatch();

	return useMutation({
		mutationFn: (data: ReactToArticleParams) => exploreApi.reactToArticle(data),
		onError: (error) => {
			console.error("[React to article error]", error);
			const message = error?.message || "Something went wrong";
			showToast("error", message);
		},
		onSuccess: (data) => {
			console.log("[React to article data]", data);
			queryClient.invalidateQueries({
				queryKey: ["articles", data.article_id],
			});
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
	return useMutation({
		mutationFn: (data: BookmarkArticleParams) =>
			exploreApi.bookmarkArticle(data),
		onError: (error) => {
			console.error("[Bookmark article error]", error);
			const message = error?.message || "Something went wrong";
			showToast("error", message);
		},
		// @ts-ignore
		onSuccess: (data, variables, context) => {
			const queryClient = useQueryClient();
			console.log("[Bookmark article data]", data);
			queryClient.invalidateQueries({
				queryKey: ["articles", variables.article_id],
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
