import useEmptyState from "@/hooks/useEmptyState";
import BackArrow from "@/components/reuseables/BackArrow";
import { NotificationSkeleton } from "@/components/fallback/SkeletonLoader";
// import {
// 	getStoredNotifications,
// 	markAllNotificationsAsRead,
// 	markNotificationAsRead,
// } from "@/constants/data";
// import { showToast } from "@/lib/utils";
import { debounce } from "lodash";
import { useCallback, useEffect, useMemo } from "react";
import { useInView } from "react-intersection-observer";
import { useNavigate } from "react-router-dom";
import {
	// ExpiredIcon,
	LoadMoreIcon,
	// LoveIcon,
	// NewPostIcon,
	// NewSessionIcon,
	// VerifiedBgIcon,
} from "@/constants/icons";
import {
	useGetAllNotifications,
	useMarkAllNotificationsAsRead,
	useMarkNotificationAsRead,
} from "@/server/actions/notifications/useNotification";

// import dayjs from "dayjs";
// import relativeTime from "dayjs/plugin/relativeTime";
// import utc from "dayjs/plugin/utc";
//
// dayjs.extend(relativeTime);
// dayjs.extend(utc);

type PostType =
	| "new_chat_request"
	| "new_chat_request_accept"
	| "new_channel_post"
	| "new_message"
	| "expired_chat"
	| "new_session"
	| "verify_account";

// type PostType = keyof typeof PostTypeIcon;

// const PostTypeIcon = {
// 	new_chat_request: LoveIcon,
// 	new_chat_request_accept: LoveIcon,
//
// 	new_message: NewPostIcon,
// 	expired_chat: ExpiredIcon,
// 	new_session: NewSessionIcon,
// 	verify_account: VerifiedBgIcon,
// 	new_channel_post: NewPostIcon,
// } as const;

function Notifications() {
	const { ref, inView } = useInView({
		threshold: 0.1,
		rootMargin: "200px",
	});
	const navigate = useNavigate();

	const {
		data,
		fetchNextPage,
		hasNextPage,
		isFetchingNextPage,
		isLoading,
		isError,
		error,
	} = useGetAllNotifications();

	// const [storedNotifs, setStoredNotifs] = useState<NotificationType[]>(() =>
	// 	getStoredNotifications(),
	// );

	// useEffect(() => {
	// 	const handleUpdate = () => {
	// 		setStoredNotifs(getStoredNotifications());
	// 	};
	// 	window.addEventListener("feelinz_notifications_updated", handleUpdate);
	// 	return () =>
	// 		window.removeEventListener("feelinz_notifications_updated", handleUpdate);
	// }, []);

	const flattenedNotifications = useMemo(
		() =>
			data?.pages?.flatMap(
				(page: { notifications?: NotificationType[] }) =>
					page?.notifications || [],
			) || [],
		[data],
	);

	// const isUsingFallback =
	// 	isError || (!isLoading && flattenedNotifications.length === 0);

	// const notificationsList: NotificationType[] = useMemo(() => {
	// 	if (isUsingFallback) {
	// 		return storedNotifs;
	// 	}
	// 	return flattenedNotifications;
	// }, [isUsingFallback, storedNotifs, flattenedNotifications]);
	const notificationsList: NotificationType[] = flattenedNotifications;

	const debouncedFetchNextPage = useMemo(
		() => debounce(fetchNextPage, 300),
		[fetchNextPage],
	);

	useEffect(() => {
		if (inView && hasNextPage && !isFetchingNextPage) {
			debouncedFetchNextPage();
		}
	}, [inView, hasNextPage, isFetchingNextPage, debouncedFetchNextPage]);

	const { emptyState } = useEmptyState({
		data: notificationsList,
		// isError: isUsingFallback ? false : isError,
		isError,
		error,
		noResultTitle: "No Notifications",
		noResultSubText: "You have no notifications",
	});

	const { mutate: markNotificationAsRead } = useMarkNotificationAsRead();
	const {
		mutate: markAllNotificationsAsRead,
		isPending: isMarkingAllAsRead,
	} = useMarkAllNotificationsAsRead();

	const unreadCount = useMemo(
		() => notificationsList.filter((n) => !n?.read_at).length,
		[notificationsList],
	);

	const handleMarkAllAsRead = useCallback(() => {
		const unreadIds = notificationsList
			.filter((n) => !n?.read_at && n?.id != null)
			.map((n) => n.id);
		if (unreadIds.length === 0) return;
		markAllNotificationsAsRead({ notification_ids: unreadIds });
	}, [markAllNotificationsAsRead, notificationsList]);

	const handleLinkAction = useCallback(
		(post: NotificationType) => {
			if (!post?.read_at && post?.id) {
				markNotificationAsRead(post.id);
			}
			const postType = (post?.data?.type || post?.type) as PostType;
			switch (postType) {
				case "new_channel_post": {
					const articleId = (post?.data as { article_id?: string })?.article_id;
					if (articleId) {
						navigate(`/explore/${articleId}`);
					}
					break;
				}
				case "new_chat_request":
					if (post?.data?.sender_id) {
						navigate(
							`/profile/${post.data.sender_id}${post?.data?.chat_id ? `/${post.data.chat_id}` : ""}`,
							{
								state: {
									isIncomingRequest: true,
									newChatRequest: true,
									notificationId: post?.id,
									requesterName: post?.data?.sender_name,
								},
							},
						);
					}
					break;
				case "new_chat_request_accept":
				case "new_message":
					if (post?.data?.chat_id) {
						navigate(`/chat/${post?.data.chat_id}`);
					} else {
						navigate("/chat");
					}
					break;
				case "expired_chat":
					navigate("/chat");
					break;
				case "new_session":
					navigate("/home");
					break;
				case "verify_account":
					navigate("/profile");
					break;
				default:
					break;
			}
		},
		[markNotificationAsRead, navigate],
	);

	return (
		<section className="flex-column gap-6 md:gap-8 page-container max-w-2xl mx-auto">
			<div className="flex flex-col items-center text-center w-full pt-1 pb-2">
				<div className="w-full flex items-center justify-between mb-2">
					<BackArrow />
					<div className="size-5" />
				</div>

				<h1 className="text-xl sm:text-2xl font-bold text-foreground">
					Notifications
				</h1>
				<p className="text-sm text-foreground-100 mt-1">
					A little update, when it matters.
				</p>
			</div>

			{isLoading ? (
				<div className="flex-column gap-3 mt-4">
					{Array.from({ length: 3 }).map((_, idx) => (
						<NotificationSkeleton key={idx} />
					))}
				</div>
			) : notificationsList.length === 0 ? (
				emptyState
			) : (
				<div className="flex flex-col w-full gap-4">
					{unreadCount > 0 && (
						<div className="flex items-center justify-between text-xs text-foreground-100 px-1 border-b border-border/40 pb-2">
							<span>
								{unreadCount} unread {unreadCount === 1 ? "update" : "updates"}
							</span>
							<button
								type="button"
								onClick={handleMarkAllAsRead}
								disabled={isMarkingAllAsRead}
								className="font-medium text-foreground underline underline-offset-2 hover:opacity-80 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
							>
								Mark all as read
							</button>
						</div>
					)}

					<ul className="flex flex-col w-full divide-y divide-border">
						{notificationsList.map((post) => {
							const postType = (post?.data?.type || post?.type) as PostType;
							const isUnread = !post?.read_at;
							// const avatar = post?.data?.sender_avatar;
							const isAcceptedRequest = postType === "new_chat_request_accept";
							// const isRejectedRequest =
							// 	postType === "new_chat_request" &&
							// 	post?.data?.status === "rejected";
							// const isPendingRequest =
							// 	postType === "new_chat_request" &&
							// 	(!post?.data?.status || post?.data?.status === "pending");

							// const Icon = PostTypeIcon[postType] || NewPostIcon;
							// const time = dayjs
							// 	.utc(post?.updated_at || post?.created_at)
							// 	.fromNow();

							return (
								<li
									key={post?.id}
									onClick={() => {
										if (isUnread && post?.id) markNotificationAsRead(post.id);
									}}
									className="py-5 sm:py-6 flex flex-col items-start text-left border-b border-border/80 last:border-b-0"
								>
									<p className="text-base sm:text-lg text-foreground font-normal leading-snug">
										{post?.data?.message || "You have a new update."}
									</p>

									<div className="mt-3">
										{postType.includes("new_chat") &&
											(isAcceptedRequest ? (
												<button
													type="button"
													onClick={(e) => {
														e.stopPropagation();
														handleLinkAction(post);
													}}
													className="text-sm font-semibold text-foreground underline underline-offset-4 hover:opacity-80 transition cursor-pointer"
												>
													Open Chat
												</button>
											) : (
												<button
													type="button"
													onClick={(e) => {
														e.stopPropagation();
														handleLinkAction(post);
													}}
													className="text-sm font-semibold text-foreground underline underline-offset-4 hover:opacity-80 transition cursor-pointer"
												>
													Check him out
												</button>
											))}

										{postType === "new_message" && (
											<button
												type="button"
												onClick={(e) => {
													e.stopPropagation();
													handleLinkAction(post);
												}}
												className="text-sm font-semibold text-foreground underline underline-offset-4 hover:opacity-80 transition cursor-pointer"
											>
												Open Chat
											</button>
										)}

										{postType === "new_channel_post" && (
											<button
												type="button"
												onClick={(e) => {
													e.stopPropagation();
													handleLinkAction(post);
												}}
												className="text-sm font-semibold text-foreground underline underline-offset-4 hover:opacity-80 transition cursor-pointer"
											>
												Read
											</button>
										)}

										{postType === "new_session" && (
											<button
												type="button"
												onClick={(e) => {
													e.stopPropagation();
													handleLinkAction(post);
												}}
												className="text-sm font-semibold text-foreground underline underline-offset-4 hover:opacity-80 transition cursor-pointer"
											>
												Open Session
											</button>
										)}

										{postType === "verify_account" && (
											<button
												type="button"
												onClick={(e) => {
													e.stopPropagation();
													handleLinkAction(post);
												}}
												className="text-sm font-semibold text-foreground underline underline-offset-4 hover:opacity-80 transition cursor-pointer"
											>
												View Profile
											</button>
										)}
									</div>
								</li>
							);
						})}
					</ul>

					{/* {!isUsingFallback && ( */}
					<div ref={ref}>
						{isFetchingNextPage && (
							<div className="w-full py-3 flex justify-center">
								<LoadMoreIcon className="size-6 animate-spin" />
							</div>
						)}
					</div>
					{/* )} */}
				</div>
			)}
		</section>
	);
}

export default Notifications;
