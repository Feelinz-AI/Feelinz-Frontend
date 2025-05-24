import useEmptyState from "@/hooks/useEmptyState";
import BackArrow from "@/components/reuseables/BackArrow";
import { NotificationSkeleton } from "@/components/fallback/SkeletonLoader";
import { LoadMoreIcon } from "@/constants/icons";
import { useGetAllNotifications } from "@/server/actions/utils/useUtils";
import { debounce } from "lodash";
import { Fragment, useEffect, useMemo } from "react";
import { useInView } from "react-intersection-observer";

function Notifications() {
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
	} = useGetAllNotifications();

	const flattenedNotifications = useMemo(
		() => data?.pages.flatMap((page: any) => page?.notifications) || [],
		[data]
	);

	const debouncedFetchNextPage = useMemo(
		() => debounce(fetchNextPage, 300),
		[fetchNextPage]
	);

	useEffect(() => {
		if (inView && hasNextPage && !isFetchingNextPage) {
			debouncedFetchNextPage();
		}
	}, [inView, hasNextPage, isFetchingNextPage, debouncedFetchNextPage]);

	const { emptyState } = useEmptyState({
		data: flattenedNotifications,
		isError,
		error,
		noResultTitle: "No Notifications",
		noResultSubText: "You have no notifications",
	});

	return (
		<section className="flex-column gap-8 md:gap-12 page-container">
			<div className="hidden md:grid grid-cols-[max-content,_1fr] gap-5 items-center">
				<BackArrow />

				<h2 className="text-center md:text-2xl max-sm:ml-[-1.5rem]">
					Notifications
				</h2>
			</div>

			{isLoading ? (
				<div className="flex-column gap-3 mt-4">
					{Array.from({ length: 3 }).map((_, idx) => (
						<NotificationSkeleton key={idx} />
					))}
				</div>
			) : isError || flattenedNotifications.length === 0 ? (
				emptyState
			) : (
				<>
					{data?.pages?.map((page: any, pageIndex: number) => (
						<Fragment key={pageIndex}>
							<ul className="gap-6 lg:gap-8 flex-column sm:px-3">
								{page?.data?.map((post: any) => {
									return (
										<li
											key={post?.id}
											className="pr-1 px-1.5 pb-2.5 drop-shadow-[0_1px_4px_rgb(0_0_0_/_0.08)] border-b border-border last:border-none grid grid-cols-[max-content,_1fr] gap-3"
										>
											{/* <item.icon className="size-9" /> */}
											<div className="flex-column">
												<p className="md:text-base font-light break-after-page">
													{post.description}
												</p>

												<p className="text-xs mt-1 text-foreground-100 row-flex-start gap-1">
													<span className="size-2 bg-grey-100 rounded-full clip-circle" />
													<span className="tracking-tighter">{post.time}</span>
												</p>
											</div>
										</li>
									);
								})}
							</ul>
						</Fragment>
					))}

					{isFetchingNextPage && (
						<div ref={ref} className="w-full py-3 flex justify-center">
							<LoadMoreIcon className="size-6 animate-spin" />
						</div>
					)}
				</>
			)}
		</section>
	);
}

export default Notifications;

{
	/* Question */
}
{
	/* <div className="grid place-items-center">
				<div className="flex-column gap-4">
					<ul className="flex-column gap-4 sm:px-3">
						<>
							{notifications.map((item, idx) => {
								return (
									<li
										key={idx}
										className="pr-1 px-1.5 pb-2.5 drop-shadow-[0_1px_4px_rgb(0_0_0_/_0.08)] border-b border-border last:border-none grid grid-cols-[max-content,_1fr] gap-3"
									>
										<item.icon className="size-9" />
										<div className="flex-column">
											<p className="md:text-base font-light break-after-page">
												{item.description}
											</p>

											<p className="text-xs mt-1 text-foreground-100 row-flex-start gap-1">
												<span className="size-2 bg-grey-100 rounded-full clip-circle" />
												<span className="tracking-tighter">{item.time}</span>
											</p>
										</div>
									</li>
								);
							})}
						</>
					</ul>

					<Link to="#" className="text-accent text-center font-semibold">
						See More
					</Link>
				</div>
			</div> */
}
