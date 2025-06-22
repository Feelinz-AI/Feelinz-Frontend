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
import { debounce } from "lodash";
import { Fragment, useCallback, useEffect, useMemo } from "react";
import { useInView } from "react-intersection-observer";
import { useNavigate } from "react-router-dom";
import { useAcceptChat } from "@/server/actions/chat/useChat";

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
	new_message: NewSessionIcon,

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
	const { mutateAsync: acceptChatMutation, isPending: isAcceptChatLoading } =
		useAcceptChat();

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

	const handleLinkAction = useCallback(
		(post: NotificationType) => {
			const postType = post.data.type as PostType;
			switch (postType) {
				case "new_channel_post":
					navigate(`/explore/${post.data?.article_id}`);
					break;
				case "new_chat_request":
					acceptChatMutation({ chat_id: post.data?.chat_id }).catch((err) => {
						console.error("Failed to accept chat:", err);
					});
					break;
				case "new_chat_request_accept":
					navigate(`/profile/${post.data?.sender_id}/${post.data?.chat_id}`);
					break;
				case "new_message":
					navigate(`/chat/${post.data?.chat_id}`);
					break;
				case "expired_chat":
					// navigate(`/chat/${post.data?.chat_id}`);
					break;
				case "new_session":
					navigate(`/home`);
					break;
				case "verify_account":
					break;
				default:
					break;
			}
		},
		[navigate, acceptChatMutation]
	);

	console.log("flattenedNotifications", data, flattenedNotifications);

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
								{page?.notifications?.map((post: NotificationType) => {
									const postType = post.data.type as PostType;
									const Icon = PostTypeIcon[postType] || NewPostIcon; // Fallback icon
									const description = `${
										post.data.message ? `${post.data.message}. ` : ""
									} ${post.data.content ? `${post.data.content}. ` : ""}`;
									const time = dayjs.utc(post.updated_at).from(dayjs.utc());
									const linkTitle = {
										new_channel_post: "Check it out",
										new_chat_request: `Click to accept ${
											post.data.sender_name || ""
										} chat request`,
										new_chat_request_accept: "Check out their full profile",
										new_message: "Check it out",
										new_session: "Go Home",
										expired_chat: null,
										verify_account: null,
									}[postType];

									return (
										<li
											key={`${post.id}-${pageIndex}`}
											className="pr-1 px-1.5 pb-2.5 drop-shadow-[0_1px_4px_rgb(0_0_0_/_0.08)] border-b border-border last:border-none grid grid-cols-[max-content,_1fr] gap-3"
										>
											<Icon className="size-9" />
											<div className="flex-column">
												<p className="md:text-base font-light break-after-page">
													{description}
													{linkTitle && (
														<button
															onClick={() => handleLinkAction(post)}
															className="link !font-light ml-px"
															disabled={
																isAcceptChatLoading &&
																postType === "new_chat_request"
															}
														>
															{linkTitle}
														</button>
													)}
												</p>

												<p className="text-xs mt-1 text-foreground-100 row-flex-start gap-1">
													<span className="size-2 bg-grey-100 rounded-full clip-circle" />
													<span className="tracking-tighter">{time}</span>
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
