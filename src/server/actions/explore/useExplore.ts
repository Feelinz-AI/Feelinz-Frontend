import {
	useInfiniteQuery,
	useMutation,
	useQuery,
	useQueryClient,
} from "@tanstack/react-query";
import { exploreApi } from ".";
import { showToast } from "@/lib/utils";
import {
	exploreQueryKeys,
	profileQueryKeys,
	utilsQueryKeys,
} from "@/server/actions/queryKeys";

export { exploreQueryKeys };

// QUERIES ----------------------------------------------------------------
export const useGetAllArticles = ({ searchValue }: { searchValue: string }) => {
	return useInfiniteQuery<any, Error, any>({
		queryKey: exploreQueryKeys.infinite(searchValue),
		queryFn: ({ pageParam = 1 }) =>
			exploreApi.getAllArticles({
				page: pageParam as number,
				query: searchValue,
			}),
		// getNextPageParam: (lastPage: PaginatedResponse<ArticleType[]>) => {
		getNextPageParam: (lastPage: GetAllArticlesResponse) => {
			const currentPage = lastPage.data.current_page;
			const lastPageNumber = lastPage.data.last_page;

			if (currentPage < lastPageNumber) {
				return currentPage + 1;
			}
			return undefined;
		},
		getPreviousPageParam: (firstPage: GetAllArticlesResponse) => {
			const currentPage = firstPage.data.current_page;
			if (currentPage > 1) {
				// Prevent going below page 1
				return currentPage - 1;
			}
			return undefined;
		},
		initialPageParam: 1,
		// placeholderData: keepPreviousData, // Maintain previous data while fetching new pages
		staleTime: 5 * 60 * 1000, // Cache for 5 minutes
	});
};

export const useGetArticleById = (article_id: string) => {
	return useQuery<
		GetArticleByIdResponse,
		Error,
		GetArticleByIdResponse["data"]
	>({
		queryKey: exploreQueryKeys.detail(article_id),
		queryFn: () => exploreApi.getArticleById({ article_id }),
		enabled: !!article_id,
		select: (data) => {
			return data.data;
		},
	});
};

export const useGetAllChannels = () => {
	return useQuery<
		GetAllChannelsResponse,
		Error,
		GetAllChannelsResponse["data"]
	>({
		queryKey: exploreQueryKeys.channels(),
		queryFn: () => exploreApi.getAllChannels(),
		select: (data) => {
			return data.data;
		},
		staleTime: 5 * 60 * 1000,
	});
};

export const useGetChannelById = (channel_id: string | number) => {
	return useQuery({
		queryKey: exploreQueryKeys.channel(channel_id),
		queryFn: () => exploreApi.getChannelById({ channel_id }),
		enabled: !!channel_id,
		select: (data) => {
			return (data?.data ?? data) as Channel;
		},
	});
};

// MUTATIONS
const updateArticleInCache = (
	queryClient: ReturnType<typeof useQueryClient>,
	articleId: string,
	updater: (article: ArticleType) => ArticleType,
) => {
	queryClient.setQueryData(exploreQueryKeys.detail(articleId), (old: any) => {
		if (!old) return old;
		if (old.data) {
			return { ...old, data: updater(old.data) };
		}
		return updater(old);
	});

	queryClient.setQueriesData(
		{ queryKey: exploreQueryKeys.infiniteAll() },
		(oldData: any) => {
			if (!oldData?.pages) return oldData;
			return {
				...oldData,
				pages: oldData.pages.map((page: any) => {
					if (!page?.data?.data) return page;
					return {
						...page,
						data: {
							...page.data,
							data: page.data.data.map((art: ArticleType) =>
								String(art.id) === String(articleId) ? updater(art) : art,
							),
						},
					};
				}),
			};
		},
	);
};

const updateChannelInCache = (
	queryClient: ReturnType<typeof useQueryClient>,
	channelId: string | number,
	updater: (channel: Channel) => Channel,
) => {
	queryClient.setQueryData(exploreQueryKeys.channels(), (old: any) => {
		if (!old) return old;
		const channels = Array.isArray(old) ? old : old?.data;
		if (!Array.isArray(channels)) return old;
		const updated = channels.map((ch: Channel) =>
			String(ch.id) === String(channelId) ? updater(ch) : ch,
		);
		return Array.isArray(old) ? updated : { ...old, data: updated };
	});

	queryClient.setQueriesData(
		{ queryKey: exploreQueryKeys.infiniteAll() },
		(oldData: any) => {
			if (!oldData?.pages) return oldData;
			return {
				...oldData,
				pages: oldData.pages.map((page: any) => {
					if (!page?.data?.data) return page;
					return {
						...page,
						data: {
							...page.data,
							data: page.data.data.map((art: ArticleType) => {
								if (
									art.channel &&
									String(art.channel.id) === String(channelId)
								) {
									return { ...art, channel: updater(art.channel) };
								}
								return art;
							}),
						},
					};
				}),
			};
		},
	);
};

export const useReactToArticle = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (data: ReactToArticleParams) => exploreApi.reactToArticle(data),
		onMutate: async (newReaction: ReactToArticleParams) => {
			await queryClient.cancelQueries({
				queryKey: exploreQueryKeys.detail(newReaction.article_id),
			});
			await queryClient.cancelQueries({
				queryKey: exploreQueryKeys.infiniteAll(),
			});

			const previousDetail = queryClient.getQueryData(
				exploreQueryKeys.detail(newReaction.article_id),
			);
			const previousInfiniteQueries = queryClient.getQueriesData({
				queryKey: exploreQueryKeys.infiniteAll(),
			});

			updateArticleInCache(queryClient, newReaction.article_id, (article) => {
				const reactions = [...(article.reactions || [])];
				const idx = reactions.findIndex(
					(r: any) => r.user_id === newReaction.user_id,
				);
				const reactionType =
					newReaction.reaction_type === "clear"
						? null
						: newReaction.reaction_type;

				if (idx >= 0) {
					if (!reactionType) {
						reactions.splice(idx, 1);
					} else {
						reactions[idx] = { ...reactions[idx], type: reactionType };
					}
				} else if (reactionType) {
					reactions.push({
						id: `reaction-${Date.now()}`,
						user_id: newReaction.user_id,
						type: reactionType,
						article_id: newReaction.article_id,
					});
				}
				return { ...article, reactions };
			});

			return { previousDetail, previousInfiniteQueries };
		},
		onError: (error, variables, context) => {
			if (context?.previousDetail) {
				queryClient.setQueryData(
					exploreQueryKeys.detail(variables.article_id),
					context.previousDetail,
				);
			}
			if (context?.previousInfiniteQueries) {
				context.previousInfiniteQueries.forEach(([queryKey, data]) => {
					queryClient.setQueryData(queryKey, data);
				});
			}
			const message = error?.message || "Something went wrong";
			showToast("error", message);
			console.error("[React to article error]", error, message);
		},
		onSettled: (_data, _error, variables) => {
			if (variables?.article_id) {
				queryClient.invalidateQueries({
					queryKey: exploreQueryKeys.detail(variables.article_id),
				});
			}
			queryClient.invalidateQueries({
				queryKey: exploreQueryKeys.infiniteAll(),
			});
			queryClient.invalidateQueries({
				queryKey: profileQueryKeys.reactions.all(),
			});
		},
	});
};

export const useBookmarkArticle = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (data: BookmarkArticleParams) =>
			exploreApi.bookmarkArticle(data),
		onMutate: async (newBookmark: BookmarkArticleParams) => {
			await queryClient.cancelQueries({
				queryKey: exploreQueryKeys.detail(newBookmark.article_id),
			});
			await queryClient.cancelQueries({
				queryKey: exploreQueryKeys.infiniteAll(),
			});

			const previousDetail = queryClient.getQueryData(
				exploreQueryKeys.detail(newBookmark.article_id),
			);
			const previousInfiniteQueries = queryClient.getQueriesData({
				queryKey: exploreQueryKeys.infiniteAll(),
			});

			const isBookmarked = newBookmark.type === "bookmark";
			updateArticleInCache(queryClient, newBookmark.article_id, (article) => ({
				...article,
				is_bookmarked: isBookmarked,
			}));

			return { previousDetail, previousInfiniteQueries };
		},
		onError: (error, variables, context) => {
			if (context?.previousDetail) {
				queryClient.setQueryData(
					exploreQueryKeys.detail(variables.article_id),
					context.previousDetail,
				);
			}
			if (context?.previousInfiniteQueries) {
				context.previousInfiniteQueries.forEach(([queryKey, data]) => {
					queryClient.setQueryData(queryKey, data);
				});
			}
			const message =
				error?.message ||
				`Error ${
					variables.type === "bookmark" ? "adding to" : "removing from"
				} bookmarks`;
			console.error("[Bookmark article error]", error, message);
		},
		onSettled: (_data, _error, variables) => {
			if (variables?.article_id) {
				queryClient.invalidateQueries({
					queryKey: exploreQueryKeys.detail(variables.article_id),
				});
			}
			queryClient.invalidateQueries({
				queryKey: utilsQueryKeys.bookmarks.all(),
			});
			queryClient.invalidateQueries({
				queryKey: exploreQueryKeys.infiniteAll(),
			});
		},
	});
};

export const useSubscribeToChannel = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({ channel_id }: { channel_id: string }) =>
			exploreApi.addChannelToFavorite({ channel_id }),
		onMutate: async ({ channel_id }) => {
			await queryClient.cancelQueries({ queryKey: exploreQueryKeys.all });
			await queryClient.cancelQueries({
				queryKey: exploreQueryKeys.channels(),
			});

			const previousChannels = queryClient.getQueryData(
				exploreQueryKeys.channels(),
			);
			const previousInfiniteQueries = queryClient.getQueriesData({
				queryKey: exploreQueryKeys.infiniteAll(),
			});

			updateChannelInCache(queryClient, channel_id, (channel) => ({
				...channel,
				is_favorited: !channel.is_favorited,
			}));

			return { previousChannels, previousInfiniteQueries };
		},
		onError: (error, variables, context) => {
			if (context?.previousChannels) {
				queryClient.setQueryData(
					exploreQueryKeys.channels(),
					context.previousChannels,
				);
			}
			if (context?.previousInfiniteQueries) {
				context.previousInfiniteQueries.forEach(([queryKey, data]) => {
					queryClient.setQueryData(queryKey, data);
				});
			}
			const message =
				error?.message ||
				`Error subscribing to channel ${variables.channel_id}`;
			console.error("[Subscribe to channel error]", error, message);
		},
		onSettled: () => {
			queryClient.invalidateQueries({
				queryKey: exploreQueryKeys.all,
			});
			queryClient.invalidateQueries({
				queryKey: exploreQueryKeys.channels(),
			});
		},
	});
};

export const useDeleteArticle = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (data: { article_id: string }) =>
			exploreApi.deleteArticle(data),
		onError: (error) => {
			console.error("[Delete article error]", error);
			const message = error?.message || "Something went wrong";
			showToast("error", message);
		},
		onSuccess: (data) => {
			console.log("[Delete article data]", data);
			queryClient.invalidateQueries({ queryKey: exploreQueryKeys.all });
		},
	});
};
