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
import { usePersistedTimer } from "@/hooks/usePersistedTimer";
import { FeaturedIcon, Star, StarFilled } from "@/constants/icons";
import { Modal } from "@/components/ui/components/Modal";
import { useRetrieveRandomChat } from "@/server/actions/chat/useChat";
import useEmptyState from "@/hooks/useEmptyState";
import CustomIcon from "@/components/reuseables/CustomIcon";
import CustomSubmit from "@/components/reuseables/CustomSubmit";
import useCheckActiveChats from "@/hooks/useCheckActiveChats";
import images from "@/constants/images";
import useUser from "@/hooks/useUser";

const FabulousFive = () => {
	const { userInfo } = useUser();
	const dispatch = useAppDispatch();
	const navigate = useNavigate();
	const {
		data: profiles = [],
		isLoading,
		isError,
		error,
	} = useGetMatchingFive();
	const { mutateAsync: knowMoreMutation, isPending: isRequestingChat } =
		useKnowMore();
	const { mutateAsync: heartUserMutation } = useHeartUser();
	const { mutateAsync: retrieveRandomChat } = useRetrieveRandomChat();
	const [heartedProfiles, setHeartedProfiles] = useState<string[]>(() => {
		const saved = localStorage.getItem("heartedProfiles");
		return saved ? JSON.parse(saved) : [];
	});

	// 15-second timer
	const { timeLeft } = usePersistedTimer(15, "fabulousFiveTimer");
	const [openProfileModal, setOpenProfileModal] = useState(false);
	const [selectedProfile, setSelectedProfile] = useState<UserType | null>(null);

	const { handleCheck, element } = useCheckActiveChats({
		callback: () => setOpenProfileModal(true),
	});

	useEffect(() => {
		if (timeLeft > 0) return;
		const activeChats = userInfo?.active_chats || 0;

		const handleExpiration = async () => {
			localStorage.setItem("nextSessionTimer", String(24 * 60 * 60));

			if (activeChats >= 3 || profiles?.length === 0) {
				dispatch(setCurrentHomeScreen("expired"));
				return;
			}
			if (selectedProfile) {
				return;
			}

			// No hearted profiles, fetch random chat if activeChats < 3
			try {
				const res = await retrieveRandomChat();

				if (res?.status !== 200) {
					throw new Error(res?.message || "Failed to retrieve random chat");
				}
				navigate(`/chat/${res.data.id}`, { replace: true });
				dispatch(setCurrentHomeScreen("expired"));
			} catch (err) {
				console.error("Failed to retrieve random chat:", err);
				dispatch(setCurrentHomeScreen("expired"));
			}
		};
		handleExpiration();
	}, [timeLeft, profiles, retrieveRandomChat, navigate, dispatch]);

	useEffect(() => {
		return () => {
			localStorage.removeItem("fabulousFiveTimer");
		};
	}, []);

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
		[heartedProfiles, heartUserMutation]
	);

	const { emptyState } = useEmptyState({
		data: profiles,
		isError,
		error,
		noResultTitle: "No profiles available!",
		noResultSubText: "Try again later",
	});

	if (isLoading) {
		return (
			<div className="page-container h-full !py-6">
				<div className="flex-column gap-4 w-full pt-4 pb-6">
					<div className="skeleton w-[80px] mx-auto h-6 rounded-sm mb-4" />

					{Array.from({ length: 3 }).map((_, idx) => (
						<PickLoader key={idx} />
					))}
				</div>
			</div>
		);
	}

	return (
		<div className="page-container h-full !pt-0">
			<div className="w-full flex-column gap-8 md:gap-12">
				<div className="sticky top-0 pt-6 pb-4 md:pt-9 bg-background -mx-[4rem] z-10">
					<h1 className="text-center">{timeLeft} s</h1>
				</div>

				{/* TOP-5 PICKS */}

				{emptyState ? (
					emptyState
				) : (
					<ul className="flex-column gap-6 pb-9">
						{profiles?.map((profile: UserType) => (
							<li
								key={profile.id}
								className="rounded-xl border bg-card shadow-card"
							>
								<div className="grid grid-cols-[1fr,max-content] items-center gap-4 py-2.5 px-3 border-b border-input">
									<h3 className="max-sm:text-[0.9rem] max-sm:leading-[18px]">
										{profile.occupation && profile.state
											? `${profile.occupation} in ${profile.state}`
											: "Unknown"}
									</h3>
									<div
										className="badge md:text-[0.9rem] !font-medium"
										onClick={() => {
											setSelectedProfile(profile);
											handleCheck();
										}}
									>
										Chat
									</div>
								</div>
								<img
									src={
										profile.avatar ||
										profile.cover_pic ||
										images.fallback_profile
									}
									alt={"User's profile"}
									className="w-full h-[340px] md:h-[450px] object-center object-cover rounded-none overflow-hidden"
								/>
								<div className="flex justify-between gap-4 py-2.5 px-3">
									<button></button>
									<button onClick={() => handleHeartClick(profile.id)}>
										<CustomIcon
											icon={
												heartedProfiles.includes(profile.id) ? StarFilled : Star
											}
											iconSize="md"
											className={
												heartedProfiles.includes(profile.id)
													? "fill-yellow-400"
													: ""
											}
										/>
									</button>
								</div>
							</li>
						))}
					</ul>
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
							handleSubmit={async () => {
								try {
									const res = await knowMoreMutation({
										profile_id: selectedProfile?.id!,
									});
									if (res?.status !== 200) {
										throw new Error(res?.message || "Failed to initiate chat");
									}
									const chat_id = res?.data?.id;
									if (chat_id) {
										navigate(`/chat/${chat_id}`, { replace: true });
									}

									setOpenProfileModal(false);
									setSelectedProfile(null);
									dispatch(setCurrentHomeScreen("expired"));
								} catch (err) {
									console.error("Error initiating chat:", err);
								}
							}}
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

export default FabulousFive;

// const profileToChat =
// 	heartedProfiles.length > 0
// 		? profiles.find((p: UserType) => heartedProfiles.includes(p.id))
// 		: profiles[Math.floor(Math.random() * profiles.length)];

// if (heartedProfiles.length > 0) {
// 	const profileToChat = profiles.find((p: UserType) =>
// 		heartedProfiles.includes(p.id)
// 	);

// 	if (profileToChat) {
// 		console.log("Profile to chat:", profileToChat);
// 		try {
// 			const res = await knowMoreMutation({
// 				profile_id: profileToChat.id,
// 			});
// 			if (res?.status !== 200) {
// 				throw new Error(res?.message || "Failed to initiate chat");
// 			}
// 			const chat_id = res?.data?.id;
// 			navigate(`/chat/${chat_id}`, { replace: true });
// 			return;
// 		} catch (err) {}
// 	}
// }
