import {
	homeQueryKeys,
	useGetMatchingFive,
	useHeartUser,
	useKnowMore,
} from "@/server/actions/home/useHome";
import { useQueryClient } from "@tanstack/react-query";
import { useAppDispatch } from "@/types";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { setCurrentHomeScreen } from "@/redux/features/appSlice";
import { useNavigate } from "react-router-dom";
import { useTimer } from "@/context/TimerContext";
import {
	DEFAULT_DISCOVERY_SESSION,
	markDiscoverySessionEnded,
	SESSION_CADENCE_SECONDS,
} from "@/lib/sessionTimer";
import { FeaturedIcon, HeartFill, LikedIcon } from "@/constants/icons";
import { Modal } from "@/components/ui/components/Modal";
import { useGetAllUserChats } from "@/server/actions/chat/useChat";
import { useGetAllNotifications } from "@/server/actions/utils/useUtils";
import { cn } from "@/lib/utils";
import useEmptyState from "@/hooks/useEmptyState";
import CustomIcon from "@/components/reuseables/CustomIcon";
import CustomSubmit from "@/components/reuseables/CustomSubmit";
import images from "@/constants/images";
// import {
// 	getActiveChats,
// 	getStoredNotifications,
// 	mockDiscoveryProfiles,
// 	mockMaleDiscoveryProfiles,
// 	saveActiveChats,
// 	saveStoredNotifications,
// } from "@/constants/data";
import { PickLoader } from "@/components/fallback/SkeletonLoader";
import useUser from "@/hooks/useUser";

const FabulousThree = () => {
	const { userInfo } = useUser();
	const dispatch = useAppDispatch();
	const navigate = useNavigate();

	const queryClient = useQueryClient();
	const hasExpiredRef = useRef(false);

	const isFemalePreference =
		userInfo?.gender?.toLowerCase() === "female" ||
		(
			userInfo?.user_preference as { gender?: string }
		)?.gender?.toLowerCase() === "male";

	const { data: rawProfiles, isLoading, isError, error } = useGetMatchingFive();

	// const defaultProfiles = isFemalePreference
	// 	? mockMaleDiscoveryProfiles
	// 	: mockDiscoveryProfiles;

	const profiles = rawProfiles && rawProfiles.length > 0 ? rawProfiles : [];

	const isFemaleUser =
		isFemalePreference || profiles.some((p) => p.gender === "male");

	const { data: fetchedChats } = useGetAllUserChats();
	const userChats = useMemo(() => fetchedChats || [], [fetchedChats]);

	const { data: notificationsData } = useGetAllNotifications();
	const notifications = useMemo(
		() =>
			notificationsData?.pages?.flatMap(
				(page: { notifications?: NotificationType[] }) =>
					page?.notifications || [],
			) || [],
		[notificationsData],
	);

	// const [notifications, setNotifications] = useState<NotificationType[]>(() =>
	// 	getStoredNotifications(),
	// );

	// useEffect(() => {
	// 	const handleNotifsUpdate = () => {
	// 		setNotifications(getStoredNotifications());
	// 	};
	// 	window.addEventListener(
	// 		"feelinz_notifications_updated",
	// 		handleNotifsUpdate,
	// 	);
	// 	return () =>
	// 		window.removeEventListener(
	// 			"feelinz_notifications_updated",
	// 			handleNotifsUpdate,
	// 		);
	// }, []);

	const pendingRequest = useMemo(() => {
		return notifications.find(
			(n: any) =>
				(n.type === "new_chat_request" ||
					n.data?.type === "new_chat_request") &&
				(!n.data?.status || n.data?.status === "pending"),
		);
	}, [notifications]);

	const hasPendingRequest = isFemaleUser && Boolean(pendingRequest);

	// const [userChats, setUserChats] = useState<UserChats[]>(() => {
	// 	if (fetchedChats && fetchedChats.length > 0) return fetchedChats;
	// 	return getActiveChats();
	// });

	// useEffect(() => {
	// 	if (fetchedChats && fetchedChats.length > 0) {
	// 		setUserChats(fetchedChats);
	// 	}
	// }, [fetchedChats]);

	// useEffect(() => {
	// 	const handleChatsUpdate = () => {
	// 		setUserChats(getActiveChats());
	// 	};
	// 	window.addEventListener("feelinz_chats_updated", handleChatsUpdate);
	// 	return () =>
	// 		window.removeEventListener("feelinz_chats_updated", handleChatsUpdate);
	// }, []);

	const activeChatsCount = userChats.filter(
		(chat) => chat.status !== "expired",
	).length;
	const isTwoSlotsFull = activeChatsCount >= 2;
	// const activeChatsCount = userInfo?.active_chats ?? userChats.length;

	const { mutateAsync: knowMoreMutation, isPending: isKnowMorePending } =
		useKnowMore();
	const { mutateAsync: heartUserMutation } = useHeartUser();
	// const { mutateAsync: retrieveRandomChat } = useRetrieveRandomChat();

	const [heartedProfiles, setHeartedProfiles] = useState<string[]>(() => {
		const saved = localStorage.getItem("heartedProfiles");
		return saved ? JSON.parse(saved) : [];
	});

	const { createTimer, resetTimer } = useTimer();

	const handleTimerExpire = useCallback(() => {
		if (hasExpiredRef.current) return;
		hasExpiredRef.current = true;
		markDiscoverySessionEnded();
		// DEV/TESTING: 3 mins (180s) countdown instead of 24 hours (revert to 24 * 60 * 60 for production)
		resetTimer("nextSessionTimer", SESSION_CADENCE_SECONDS);
		dispatch(setCurrentHomeScreen("expired"));
		queryClient.invalidateQueries({ queryKey: homeQueryKeys.sessionStatus() });
	}, [dispatch, resetTimer, queryClient]);

	const { timeLeft } = createTimer({
		key: "fabulousFiveTimer",
		initialTime: DEFAULT_DISCOVERY_SESSION,
		formatType: "seconds",
		onExpire: handleTimerExpire,
	});

	const formattedTime = `${String(
		Math.floor(Math.max(0, timeLeft) / 60),
	).padStart(2, "0")}:${String(Math.max(0, timeLeft) % 60).padStart(2, "0")}`;

	const [openProfileModal, setOpenProfileModal] = useState(false);

	useEffect(() => {
		if (timeLeft <= 0) {
			handleTimerExpire();
		}
	}, [timeLeft, handleTimerExpire]);

	useEffect(() => {
		const timeout = setTimeout(() => {
			localStorage.setItem("heartedProfiles", JSON.stringify(heartedProfiles));
		}, 500);
		return () => clearTimeout(timeout);
	}, [heartedProfiles]);

	const handleHeartClick = useCallback(
		async (profileId: string) => {
			const isHearted = heartedProfiles.includes(profileId);
			const newHeartedProfiles = isHearted
				? heartedProfiles.filter((id) => id !== profileId)
				: [...heartedProfiles, profileId];
			setHeartedProfiles(newHeartedProfiles);

			try {
				await heartUserMutation({
					profile_id: profileId,
					type: isHearted ? "unheart" : "heart",
				});
			} catch (error) {
				console.error("Heart action failed:", error);
				setHeartedProfiles(heartedProfiles); // Revert on error
			}
		},
		[heartedProfiles, heartUserMutation],
	);

	const handleAskHerName = useCallback(
		async (profile: DiscoveryProfile) => {
			if (isTwoSlotsFull) return;

			try {
				const res = await knowMoreMutation({ profile_id: profile.id });
				const chatId = (res as any)?.id || res?.data?.id;

				if (chatId) {
					setOpenProfileModal(false);
					navigate(`/chat/${chatId}`);
				}
			} catch (error) {
				void error;
			}

			// if (chat_id) {
			// 	setOpenProfileModal(false);
			// 	setSelectedProfile(null);
			// 	dispatch(setCurrentHomeScreen("expired"));
			// 	resetTimer("nextSessionTimer", 24 * 60 * 60);
			// 	navigate(`/chat/${chat_id}`, { replace: true });

			// const chatId =
			// profile.chat_id || `chat-disc-${profile.id.replace("usr-disc-", "")}`;
			// profile?.chat_id || "";
			// const displayName =
			// 	profile.first_name ||
			// 	(profile as { name?: string }).name?.split(" ")[0] ||
			// 	"Amara";

			// const existingChats = getActiveChats();
			// const alreadyExists = existingChats.some(
			// 	(c) => c.chat_id === chatId || c.other_user.id === profile.id,
			// );

			// if (!alreadyExists) {
			// 	const newChat: UserChats = {
			// 		chat_id: chatId,
			// 		status: "pending",
			// 		is_consented: false,
			// 		last_message: "",
			// 		created_at: new Date().toISOString(),
			// 		expires_at: new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString(),
			// 		other_user: {
			// 			id: profile.id,
			// 			name: displayName,
			// 			first_name: displayName,
			// 			occupation: profile.occupation || "",
			// 			location:
			// 				(profile as { location?: string }).location || "Lagos, Nigeria",
			// 			avatar: profile.avatar || profile.selfie || "",
			// 		},
			// 	};
			// 	saveActiveChats([newChat, ...existingChats]);

			// 	const senderName =
			// 		userInfo?.first_name ||
			// 		(userInfo as { name?: string })?.name ||
			// 		"Tobi";
			// 	const notifications = getStoredNotifications();
			// 	const newNotif: NotificationType = {
			// 		id: `notif-${Date.now()}`,
			// 		type: "new_chat_request",
			// 		notifiable_type: "App\\Models\\User",
			// 		notifiable_id: profile.id,
			// 		data: {
			// 			type: "new_chat_request",
			// 			chat_id: chatId,
			// 			sender_id: userInfo?.id || "usr-auth-001",
			// 			sender_name: senderName,
			// 			message: `${senderName} sent you a message.`,
			// 			content: "",
			// 			article_id: "",
			// 		},
			// 		read_at: null,
			// 		created_at: new Date().toISOString(),
			// 		updated_at: new Date().toISOString(),
			// 	};
			// 	saveStoredNotifications([newNotif, ...notifications]);
			// }

			// if (typeof window !== "undefined") {
			// 	if (!localStorage.getItem(`feelinz_msgs_${chatId}`)) {
			// 		localStorage.setItem(`feelinz_msgs_${chatId}`, JSON.stringify([]));
			// 	}
			// }

			// chatId && navigate(`/chat/${chatId}`);
		},
		[isTwoSlotsFull, knowMoreMutation, navigate],
	);

	const { emptyState } = useEmptyState({
		data: profiles,
		// isError,
		isError: isError && !profiles?.length,
		error,
		noResultTitle: "No profiles available!",
		noResultSubText: "Try again later",
	});

	if (isLoading) {
		return (
			<div className="page-container !py-4">
				<div className="flex-column gap-5 w-full pb-6">
					<div className="skeleton w-full h-12 rounded-xl" />

					{Array.from({ length: 3 }).map((_, idx) => (
						<PickLoader key={idx} />
					))}
				</div>
			</div>
		);
	}

	return (
		<div className="page-container !pt-2">
			<div className="w-full flex-column gap-4 md:gap-6">
				<div className="sticky top-0 z-20 bg-background py-2 flex flex-col gap-2.5">
					<div className="row-flex-btwn rounded-xl bg-amber-100/80 px-4 py-3 sm:px-5 sm:py-3.5">
						<p className="text-sm sm:text-base font-normal text-foreground tracking-normal">
							Your Serendipitous Seven
						</p>
						<span className="text-lg sm:text-xl font-bold tabular-nums tracking-normal text-foreground">
							{formattedTime}
						</span>
					</div>

					{hasPendingRequest && (
						<button
							type="button"
							onClick={() => {
								if (
									pendingRequest?.data?.sender_id &&
									pendingRequest?.data?.chat_id
								) {
									navigate(
										`/profile/${pendingRequest.data.sender_id}/${pendingRequest.data.chat_id}`,
										{
											state: {
												isIncomingRequest: true,
												newChatRequest: true,
												notificationId: pendingRequest.id,
												requesterName: pendingRequest.data.sender_name,
											},
										},
									);
								} else {
									navigate("/notifications");
								}
							}}
							className="w-full rounded-xl bg-amber-100/80 hover:bg-amber-200/80 transition px-4 py-3 sm:px-5 sm:py-3.5 text-center cursor-pointer active:scale-[0.99]"
						>
							<p className="text-sm sm:text-base font-semibold text-foreground tracking-normal">
								A request is waiting
							</p>
						</button>
					)}
				</div>

				{emptyState ? (
					emptyState
				) : (
					<div className="flex-column pb-9">
						<ul className="flex-column gap-7">
							{profiles?.map((profile, index: number) => {
								const isHearted = heartedProfiles.includes(profile.id);
								const isAlreadyInChat =
									// Boolean(profile.in_chat) ||
									// Boolean(profile.chat_id) ||
									Boolean(
										userChats.some(
											(chat) =>
												chat.other_user?.id === profile.id &&
												chat.status !== "expired",
										),
									);
								const isAskDisabled = isAlreadyInChat || isTwoSlotsFull;

								const buttonLabel =
									profile.gender === "male"
										? "Ask his Name"
										: profile.gender === "female"
											? "Ask her Name"
											: "Ask Name";

								const actionLabel = isAlreadyInChat
									? "Already in Chat"
									: isTwoSlotsFull
										? "Two slots full"
										: buttonLabel;

								const image =
									profile.selfie || images.fallback_post_image || undefined;

								return (
									<li key={profile.id} className="flex-column">
										<div className="relative overflow-hidden rounded-xl bg-background-100 shadow-card">
											<img
												src={image}
												alt={""}
												className="w-full h-[420px] sm:h-[460px] md:h-[480px] object-center object-cover"
											/>

											<div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />

											<div className="absolute bottom-3.5 left-4 right-4">
												<h3 className="text-base sm:text-lg font-bold text-white tracking-normal drop-shadow-sm">
													{profile.occupation
														? profile.occupation
														: "Unknown Occupation"}
												</h3>
											</div>
										</div>

										{isFemaleUser || profile.gender === "male" ? (
											<div className="mt-3">
												<button
													type="button"
													onClick={() => handleHeartClick(profile.id)}
													className={cn(
														"row-flex gap-2 rounded-xl py-3 px-4 text-sm sm:text-base font-semibold text-foreground transition active:scale-[0.99] w-full",
														isHearted
															? "bg-amber-200/90 ring-1 ring-accent"
															: "bg-amber-100/80 hover:bg-amber-200/70",
													)}
												>
													<CustomIcon
														icon={isHearted ? HeartFill : LikedIcon}
														iconSize="sm"
														className={cn(
															"size-4 sm:size-5",
															isHearted
																? "text-foreground fill-foreground"
																: "text-foreground",
														)}
													/>
													<span>Cute</span>
												</button>
											</div>
										) : (
											<div className="mt-3 grid grid-cols-2 gap-3">
												<button
													type="button"
													onClick={() => handleHeartClick(profile.id)}
													className={cn(
														"row-flex gap-2 rounded-xl py-3 px-4 text-sm sm:text-base font-semibold text-foreground transition active:scale-[0.99]",
														isHearted
															? "bg-amber-200/90 ring-1 ring-accent"
															: "bg-amber-100/80 hover:bg-amber-200/70",
													)}
												>
													<CustomIcon
														icon={isHearted ? HeartFill : LikedIcon}
														iconSize="sm"
														className={cn(
															"size-4 sm:size-5",
															isHearted
																? "text-foreground fill-foreground"
																: "text-foreground",
														)}
													/>
													<span>Cute</span>
												</button>

												<button
													type="button"
													disabled={isAskDisabled || isKnowMorePending}
													onClick={() => {
														if (isAskDisabled) return;
														handleAskHerName(profile);
													}}
													className={cn(
														"row-flex rounded-xl py-3 px-4 text-sm sm:text-base font-semibold transition",
														isAskDisabled
															? "bg-muted text-white cursor-not-allowed"
															: "bg-secondary text-secondary-foreground hover:opacity-90 active:scale-[0.99]",
													)}
												>
													{actionLabel}
												</button>
											</div>
										)}

										<p className="mt-2.5 text-center text-xs sm:text-sm text-foreground-100">
											{index + 1} of {profiles.length}
										</p>
									</li>
								);
							})}
						</ul>

						<p className="mt-6 text-center text-sm text-foreground-100">
							Cute is private. Only you know.
						</p>
					</div>
				)}
			</div>

			<>
				<Modal
					openModal={openProfileModal}
					setOpenModal={() => setOpenProfileModal(false)}
					modalStyles=""
				>
					<div className="mt-3 mb-1 min-[500px]:px-3">
						<div className="flex-column items-center gap-5">
							<CustomIcon icon={FeaturedIcon} className="h-fit w-16" />

							<p className="max-w-[38ch] text-base text-center text-foreground-100 leading-6">
								Are you sure you want to initiate a chat with this person?
							</p>
						</div>

						<CustomSubmit
							// handleSubmit={handleKnowMore}
							// isLoading={isRequestingChat}
							handleSubmit={() => null}
							handleClose={() => {
								setOpenProfileModal(false);
							}}
							actionText="Proceed"
							cancelText="Stop"
						/>
					</div>
				</Modal>

				{/* {element} */}
			</>
		</div>
	);
};

export default FabulousThree;
