import { PickLoader } from "@/components/fallback/SkeletonLoader";
import {
	useGetMatchingFive,
	useHeartUser,
	useKnowMore,
} from "@/server/actions/home/useHome";
import { useAppDispatch } from "@/types";
import { useCallback, useEffect, useState } from "react";
import { setCurrentHomeScreen } from "@/redux/features/appSlice";
import { useNavigate } from "react-router-dom";
import { useTimer } from "@/context/TimerContext";
import { FeaturedIcon, HeartFill, LikedIcon } from "@/constants/icons";
import { Modal } from "@/components/ui/components/Modal";
import {
	useGetAllUserChats,
	useRetrieveRandomChat,
} from "@/server/actions/chat/useChat";
import { cn } from "@/lib/utils";
import useEmptyState from "@/hooks/useEmptyState";
import CustomIcon from "@/components/reuseables/CustomIcon";
import CustomSubmit from "@/components/reuseables/CustomSubmit";
import useCheckActiveChats from "@/hooks/useCheckActiveChats";
import images from "@/constants/images";
import { mockDiscoveryProfiles, mockUserChats } from "@/constants/data";
import useUser from "@/hooks/useUser";

const FabulousThree = () => {
	const { userInfo } = useUser();
	const dispatch = useAppDispatch();
	const navigate = useNavigate();
	const {
		data: profiles = mockDiscoveryProfiles,
		isError,
		error,
	} = useGetMatchingFive();
	const { data: fetchedChats } = useGetAllUserChats();

	const userChats = fetchedChats ?? userInfo?.chats ?? mockUserChats;
	const activeChatsCount = userInfo?.active_chats ?? userChats.length;
	const isTwoSlotsFull = activeChatsCount >= 2;

	const { mutateAsync: knowMoreMutation, isPending: isRequestingChat } =
		useKnowMore();
	const { mutateAsync: heartUserMutation } = useHeartUser();
	const { mutateAsync: retrieveRandomChat } = useRetrieveRandomChat();

	const [heartedProfiles, setHeartedProfiles] = useState<string[]>(() => {
		const saved = localStorage.getItem("heartedProfiles");
		return saved ? JSON.parse(saved) : [];
	});

	const { createTimer, resetTimer } = useTimer();
	const { timeLeft } = createTimer({
		key: "fabulousFiveTimer",
		initialTime: 30,
		formatType: "seconds",
	});

	const formattedTime = `${String(
		Math.floor(Math.max(0, timeLeft) / 60),
	).padStart(2, "0")}:${String(Math.max(0, timeLeft) % 60).padStart(2, "0")}`;

	const [openProfileModal, setOpenProfileModal] = useState(false);
	const [selectedProfile, setSelectedProfile] = useState<UserType | null>(null);

	const { handleCheck, element } = useCheckActiveChats({
		callback: () => setOpenProfileModal(true),
	});

	useEffect(() => {
		if (timeLeft > 0) return;
		const activeChats = userInfo?.active_chats || 0;

		const handleExpiration = async () => {
			resetTimer("nextSessionTimer", 24 * 60 * 60);

			if (activeChats >= 3 || profiles?.length === 0) {
				dispatch(setCurrentHomeScreen("expired"));
				return;
			}
			if (selectedProfile) {
				dispatch(setCurrentHomeScreen("expired"));
				return;
			}

			// fetch random chat if activeChats < 3
			try {
				const res = await retrieveRandomChat();
				if (res?.status !== 200) {
					throw new Error(res?.message || "Failed to retrieve random chat");
				}
				navigate(`/chat/${res.data.id}`, { replace: true });
				dispatch(setCurrentHomeScreen("expired"));
				resetTimer("nextSessionTimer", 24 * 60 * 60);
			} catch (err) {
				console.error("Failed to retrieve random chat:", err);
				dispatch(setCurrentHomeScreen("expired"));
			}
		};
		// handleExpiration();

		return () => {
			localStorage.removeItem("fabulousFiveTimer");
		};
	}, [timeLeft, profiles, retrieveRandomChat, navigate, dispatch]);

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

	const handleKnowMore = useCallback(async () => {
		try {
			const res = await knowMoreMutation({
				profile_id: selectedProfile?.id!,
			});
			if (res?.status !== 200) {
				throw new Error(res?.message || "Failed to initiate chat");
			}
			const chat_id = res?.data?.id;
			if (chat_id) {
				setOpenProfileModal(false);
				setSelectedProfile(null);
				dispatch(setCurrentHomeScreen("expired"));
				resetTimer("nextSessionTimer", 24 * 60 * 60);
				navigate(`/chat/${chat_id}`, { replace: true });
			}
		} catch (err) {
			console.error("Error initiating chat:", err);
		}
	}, [knowMoreMutation, selectedProfile, navigate, dispatch]);

	const { emptyState } = useEmptyState({
		data: profiles,
		// isError,
		isError: isError && !profiles?.length,
		error,
		noResultTitle: "No profiles available!",
		noResultSubText: "Try again later",
	});

	if (false) {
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
				<div className="sticky top-0 z-20 bg-background py-2">
					<div className="row-flex-btwn rounded-xl bg-amber-100/80 px-4 py-3 sm:px-5 sm:py-3.5">
						<p className="text-sm sm:text-base font-normal text-foreground tracking-normal">
							Your Serendipitous Seven
						</p>
						<span className="text-lg sm:text-xl font-bold tabular-nums tracking-normal text-foreground">
							{formattedTime}
						</span>
					</div>
				</div>

				{emptyState ? (
					emptyState
				) : (
					<div className="flex-column pb-9">
						<ul className="flex-column gap-7">
							{profiles?.map((profile: UserType, index: number) => {
								const isHearted = heartedProfiles.includes(profile.id);
								const isAlreadyInChat =
									Boolean(profile.in_chat) ||
									Boolean(profile.chat_id) ||
									Boolean(
										userChats.some(
											(chat) =>
												chat.other_user?.id === profile.id &&
												chat.status !== "expired",
										),
									);
								const isAskDisabled = isAlreadyInChat || isTwoSlotsFull;
								const actionLabel = isAlreadyInChat
									? "Already in Chat"
									: isTwoSlotsFull
										? "Two slots full"
										: "Ask Her Name";

								return (
									<li key={profile.id} className="flex-column">
										<div className="relative overflow-hidden rounded-2xl bg-background-100 shadow-card">
											<img
												src={
													profile.avatar ||
													profile.cover_pic ||
													images.fallback_profile
												}
												alt={profile.occupation || "User's profile"}
												className="w-full h-[380px] sm:h-[430px] md:h-[460px] object-center object-cover"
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
												disabled={isAskDisabled}
												onClick={() => {
													if (isAskDisabled) return;
													setSelectedProfile(profile);
													handleCheck();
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
							handleSubmit={handleKnowMore}
							isLoading={isRequestingChat}
							handleClose={() => {
								setOpenProfileModal(false);
								setSelectedProfile(null);
							}}
							actionText="Proceed"
							cancelText="Stop"
						/>
					</div>
				</Modal>

				{element}
			</>
		</div>
	);
};

export default FabulousThree;
