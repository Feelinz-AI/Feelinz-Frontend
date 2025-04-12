import { useEffect } from "react";
import { useInView } from "react-intersection-observer";
import {
	QueryFunctionContext,
	useInfiniteQuery,
	UseInfiniteQueryOptions,
	QueryKey,
} from "@tanstack/react-query";
import { Loader2 } from "lucide-react";

interface UseInfiniteScrollProps<TData, TError> {
	queryKey: QueryKey;
	queryFn: (context: QueryFunctionContext<QueryKey, number>) => Promise<TData>;
	initialPageParam?: number;
	getNextPageParam: (lastPage: TData, allPages: TData[]) => number | undefined;
	getPreviousPageParam?: (
		firstPage: TData,
		allPages: TData[]
	) => number | undefined;
	options?: Omit<
		UseInfiniteQueryOptions<TData, TError, TData, TData, QueryKey>,
		| "queryKey"
		| "queryFn"
		| "initialPageParam"
		| "getNextPageParam"
		| "getPreviousPageParam"
	>;
}

const useInfiniteScroll = <TData, TError = unknown>({
	queryKey,
	queryFn,
	initialPageParam = 1,
	getNextPageParam,
	getPreviousPageParam,
	options,
}: UseInfiniteScrollProps<TData, TError>) => {
	const { ref, inView } = useInView({
		threshold: 0.1,
		rootMargin: "100px",
	});

	const queryResult = useInfiniteQuery<TData, TError, TData>({
		queryKey,
		// @ts-ignore
		queryFn,
		initialPageParam,
		getNextPageParam,
		getPreviousPageParam,
		...options,
	});

	const { hasNextPage, fetchNextPage, isFetchingNextPage } = queryResult;

	useEffect(() => {
		const loadNextPage = async () => {
			if (inView && hasNextPage && !isFetchingNextPage) {
				await fetchNextPage();
			}
		};

		loadNextPage();
	}, [inView, fetchNextPage, hasNextPage, isFetchingNextPage]);

	const loadingElement = (
		<div ref={ref} className="w-full pb-4 flex justify-center">
			{isFetchingNextPage && <Loader2 className="size-6 animate-spin" />}
		</div>
	);

	return {
		...queryResult,
		loadingElement,
	};
};

export default useInfiniteScroll;
