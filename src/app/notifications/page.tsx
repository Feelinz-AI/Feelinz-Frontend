import useEmptyState from "@/hooks/useEmptyState";
import BackArrow from "@/components/reuseables/BackArrow";
import { NotificationSkeleton } from "@/components/fallback/SkeletonLoader";
import {
	ExpiredIcon,
	LoadMoreIcon,
	LoveIcon,
	NewPostIcon,
	NewSessionIcon,
	VerifiedBgIcon,
} from "@/constants/icons";
import { useGetAllNotifications } from "@/server/actions/utils/useUtils";
import {
	getActiveChats,
	getStoredNotifications,
	markAllNotificationsAsRead,
	markNotificationAsRead,
	saveActiveChats,
	updateNotificationStatus,
} from "@/constants/data";
import { showToast } from "@/lib/utils";
import { debounce } from "lodash";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useInView } from "react-intersection-observer";
import { useNavigate } from "react-router-dom";

import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import utc from "dayjs/plugin/utc";

dayjs.extend(relativeTime);
dayjs.extend(utc);

type PostType = keyof typeof PostTypeIcon;

const PostTypeIcon = {
	new_chat_request: LoveIcon,
	new_chat_request_accept: LoveIcon,
	new_channel_post: NewPostIcon,
	new_message: NewPostIcon,
	expired_chat: ExpiredIcon,
	new_session: NewSessionIcon,
	verify_account: VerifiedBgIcon,
} as const;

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

	const [storedNotifs, setStoredNotifs] = useState<NotificationType[]>(() =>
		getStoredNotifications(),
	);

	useEffect(() => {
		const handleUpdate = () => {
			setStoredNotifs(getStoredNotifications());
		};
		window.addEventListener("feelinz_notifications_updated", handleUpdate);
		return () =>
			window.removeEventListener("feelinz_notifications_updated", handleUpdate);
	}, []);

	const flattenedNotifications = useMemo(
		() => data?.pages?.flatMap((page: any) => page?.notifications) || [],
		[data],
	);

	const isUsingFallback =
		isError || (!isLoading && flattenedNotifications.length === 0);

	const notificationsList: NotificationType[] = useMemo(() => {
		if (isUsingFallback) {
			return storedNotifs;
		}
		return flattenedNotifications;
	}, [isUsingFallback, storedNotifs, flattenedNotifications]);

	const debouncedFetchNextPage = useMemo(
		() => debounce(fetchNextPage, 300),
		[fetchNextPage],
	);

	useEffect(() => {
		if (inView && hasNextPage && !isFetchingNextPage && !isUsingFallback) {
			debouncedFetchNextPage();
		}
	}, [
		inView,
		hasNextPage,
		isFetchingNextPage,
		debouncedFetchNextPage,
		isUsingFallback,
	]);

	const { emptyState } = useEmptyState({
		data: notificationsList,
		isError: isUsingFallback ? false : isError,
		error,
		noResultTitle: "No Notifications",
		noResultSubText: "You have no notifications",
	});

	const unreadCount = useMemo(
		() => notificationsList.filter((n) => !n?.read_at).length,
		[notificationsList],
	);

	const handleMarkAllAsRead = useCallback(() => {
		markAllNotificationsAsRead();
		showToast("success", "All notifications marked as read");
	}, []);

	const handleLinkAction = useCallback(
		(post: NotificationType) => {
			markNotificationAsRead(post?.id);
			const postType = (post?.data?.type || post?.type) as PostType;
			switch (postType) {
				case "new_channel_post":
					navigate(`/explore/${post?.data?.article_id || "art-exp-001"}`);
					break;
				case "new_chat_request":
					navigate(
						`/profile/${post?.data?.sender_id || "usr-disc-001"}/${post?.data?.chat_id || "chat-disc-001"}`,
						{
							state: { newChatRequest: true },
						},
					);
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
		[navigate],
	);

	const handleAcceptRequest = useCallback(
		(post: NotificationType) => {
			markNotificationAsRead(post?.id);
			const chatId = post?.data?.chat_id || `chat-disc-${Date.now()}`;
			const activeChats = getActiveChats();
			const activeCount = activeChats.filter(
				(c) => c.status === "active",
			).length;

			if (activeCount >= 2) {
				showToast(
					"info",
					"You have 2 active conversations. Please view the request to manage your slots.",
				);
				navigate(
					`/profile/${post?.data?.sender_id || "usr-disc-001"}/${chatId}`,
					{
						state: { newChatRequest: true },
					},
				);
				return;
			}

			const existingIndex = activeChats.findIndex((c) => c.chat_id === chatId);
			if (existingIndex >= 0) {
				const updated = [...activeChats];
				updated[existingIndex] = {
					...updated[existingIndex],
					status: "active",
					is_consented: true,
				};
				saveActiveChats(updated);
			} else {
				const newChat: UserChats = {
					chat_id: chatId,
					other_user: {
						id: post?.data?.sender_id || "usr-disc-001",
						name: post?.data?.sender_name || "Someone",
						first_name: post?.data?.sender_name?.split(" ")[0] || "Someone",
						occupation: post?.data?.sender_occupation || "Creative director",
						location: "Lagos, Nigeria",
						avatar:
							post?.data?.sender_avatar ||
							"https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80",
					},
					last_message: post?.data?.content || "Hello! Let's connect.",
					status: "active",
					expires_at: new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString(),
					is_consented: true,
					created_at: new Date().toISOString(),
				};
				saveActiveChats([newChat, ...activeChats]);
			}

			updateNotificationStatus(post?.id, "accepted");
			showToast(
				"success",
				`Accepted ${post?.data?.sender_name || "user"}'s chat request!`,
			);
			navigate(`/chat/${chatId}`);
		},
		[navigate],
	);

	const handleDismissRequest = useCallback((post: NotificationType) => {
		updateNotificationStatus(post?.id, "rejected");
		showToast("info", "Request dismissed.");
	}, []);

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

			{isLoading && !isUsingFallback ? (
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
								className="font-medium text-foreground underline underline-offset-2 hover:opacity-80 transition cursor-pointer"
							>
								Mark all as read
							</button>
						</div>
					)}

					<ul className="flex flex-col w-full divide-y divide-border">
						{notificationsList.map((post) => {
							const postType = (post?.data?.type || post?.type) as PostType;
							const Icon = PostTypeIcon[postType] || NewPostIcon;
							const isUnread = !post?.read_at;
							const time = dayjs
								.utc(post?.updated_at || post?.created_at)
								.fromNow();
							const avatar = post?.data?.sender_avatar;
							const isPendingRequest =
								postType === "new_chat_request" &&
								(!post?.data?.status || post?.data?.status === "pending");
							const isAcceptedRequest =
								postType === "new_chat_request" &&
								post?.data?.status === "accepted";
							const isRejectedRequest =
								postType === "new_chat_request" &&
								post?.data?.status === "rejected";

							return (
								<li
									key={post?.id}
									onClick={() => {
										if (isUnread) markNotificationAsRead(post?.id);
									}}
									className="py-4.5 sm:py-5 flex items-start gap-3.5 transition hover:bg-neutral-50/50 dark:hover:bg-neutral-900/30 px-1 sm:px-2 rounded-lg"
								>
									<div className="relative shrink-0 mt-0.5">
										{avatar ? (
											<img
												src={avatar}
												alt={post?.data?.sender_name || "User"}
												className="size-10 rounded-full object-cover border border-border/50"
											/>
										) : (
											<div className="size-10 rounded-full bg-secondary/10 flex items-center justify-center">
												<Icon className="size-5 text-foreground" />
											</div>
										)}
										{isUnread && (
											<span
												className="absolute -top-0.5 -right-0.5 size-2.5 rounded-full bg-accent ring-2 ring-background"
												title="Unread"
											/>
										)}
									</div>

									<div className="flex-1 min-w-0">
										<p className="text-sm sm:text-base text-foreground font-normal leading-snug">
											{post?.data?.message || "You have a new update."}
										</p>

										{post?.data?.content && postType !== "new_message" && (
											<p className="text-xs sm:text-sm text-foreground-100 mt-1 line-clamp-2">
												{post?.data.content}
											</p>
										)}

										<div className="mt-2.5 flex flex-wrap items-center gap-3">
											{postType === "new_message" && (
												<button
													type="button"
													onClick={(e) => {
														e.stopPropagation();
														handleLinkAction(post);
													}}
													className="text-xs sm:text-sm font-semibold text-foreground underline underline-offset-4 hover:opacity-80 transition cursor-pointer"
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
													className="text-xs sm:text-sm font-semibold text-foreground underline underline-offset-4 hover:opacity-80 transition cursor-pointer"
												>
													Read
												</button>
											)}

											{postType === "new_chat_request" && (
												<>
													{isPendingRequest && (
														<div className="flex flex-wrap items-center gap-2">
															<button
																type="button"
																onClick={(e) => {
																	e.stopPropagation();
																	handleAcceptRequest(post);
																}}
																className="bg-primary text-foreground font-semibold px-3.5 py-1 rounded-full text-xs hover:opacity-90 active:scale-95 transition cursor-pointer"
															>
																Chat
															</button>
															<button
																type="button"
																onClick={(e) => {
																	e.stopPropagation();
																	handleDismissRequest(post);
																}}
																className="border border-border text-foreground-100 hover:text-foreground font-medium px-3 py-1 rounded-full text-xs transition cursor-pointer"
															>
																Dismiss
															</button>
															<button
																type="button"
																onClick={(e) => {
																	e.stopPropagation();
																	handleLinkAction(post);
																}}
																className="text-xs font-semibold text-foreground underline underline-offset-4 hover:opacity-80 transition cursor-pointer ml-1"
															>
																View Profile First
															</button>
														</div>
													)}
													{isAcceptedRequest && (
														<div className="flex items-center gap-2">
															<span className="text-[11px] font-medium text-emerald-700 bg-emerald-100 dark:bg-emerald-950/40 px-2.5 py-0.5 rounded-full">
																Accepted
															</span>
															<button
																type="button"
																onClick={(e) => {
																	e.stopPropagation();
																	handleLinkAction(post);
																}}
																className="text-xs font-semibold text-foreground underline underline-offset-4 hover:opacity-80 transition cursor-pointer"
															>
																Open Chat
															</button>
														</div>
													)}
													{isRejectedRequest && (
														<span className="text-xs text-foreground-100 italic">
															Dismissed
														</span>
													)}
												</>
											)}

											{postType === "new_chat_request_accept" && (
												<button
													type="button"
													onClick={(e) => {
														e.stopPropagation();
														handleLinkAction(post);
													}}
													className="text-xs sm:text-sm font-semibold text-foreground underline underline-offset-4 hover:opacity-80 transition cursor-pointer"
												>
													Open Chat
												</button>
											)}

											{postType === "new_session" && (
												<button
													type="button"
													onClick={(e) => {
														e.stopPropagation();
														handleLinkAction(post);
													}}
													className="text-xs sm:text-sm font-semibold text-foreground underline underline-offset-4 hover:opacity-80 transition cursor-pointer"
												>
													Go Home
												</button>
											)}

											{postType === "verify_account" && (
												<button
													type="button"
													onClick={(e) => {
														e.stopPropagation();
														handleLinkAction(post);
													}}
													className="text-xs sm:text-sm font-semibold text-foreground underline underline-offset-4 hover:opacity-80 transition cursor-pointer"
												>
													View Profile
												</button>
											)}
										</div>

										<p className="text-[11px] text-foreground-100 mt-2">
											{time}
										</p>
									</div>
								</li>
							);
						})}
					</ul>

					{!isUsingFallback && (
						<div ref={ref}>
							{isFetchingNextPage && (
								<div className="w-full py-3 flex justify-center">
									<LoadMoreIcon className="size-6 animate-spin" />
								</div>
							)}
						</div>
					)}
				</div>
			)}
		</section>
	);
}

export default Notifications;
