import { PickLoader } from "@/components/fallback/SkeletonLoader";
import {
	useGetMatchingFive,
	useHeartUser,
	useKnowMore,
} from "@/server/actions/home/useHome";
import { useAppDispatch } from "@/types";
import { useEffect, useState } from "react";
import { setCurrentHomeScreen } from "@/redux/features/appSlice";
import { useNavigate } from "react-router-dom";
import { pick } from "@/constants/data";
import { usePersistedTimer } from "@/hooks/usePersistedTimer";
import { FeaturedIcon, Star } from "@/constants/icons";
import { Modal } from "@/components/ui/components/Modal";

import useEmptyState from "@/hooks/useEmptyState";
import CustomIcon from "@/components/reuseables/CustomIcon";
import CustomSubmit from "@/components/reuseables/CustomSubmit";
import images from "@/constants/images";

const FabulousFive = () => {
	const activeChats = 1;
	const dispatch = useAppDispatch();
	const navigate = useNavigate();
	const {
		data: profiles = [],
		isLoading,
		isError,
		error,
	} = useGetMatchingFive();
	const { mutateAsync: knowMoreMutation } = useKnowMore();
	const { mutateAsync: heartUserMutation } = useHeartUser();
	const [heartedProfiles, setHeartedProfiles] = useState<string[]>(() => {
		const saved = localStorage.getItem("heartedProfiles");
		return saved ? JSON.parse(saved) : [];
	});
	const [openProfileModal, setOpenProfileModal] = useState<{
		open: boolean;
		profile: Profile | null;
	}>({
		open: false,
		profile: null,
	});

	// 40-second timer
	const { timeLeft } = usePersistedTimer(40, "fabulousFiveTimer", () => {
		if (activeChats >= 3) {
			dispatch(setCurrentHomeScreen("new"));
		} else {
			const profileToChat =
				heartedProfiles.length > 0
					? profiles.find((p: Profile) => heartedProfiles.includes(p.id))
					: profiles[Math.floor(Math.random() * profiles.length)];
			if (profileToChat) {
				knowMoreMutation({ profile_id: profileToChat.id }).then((res) => {
					const profile = res?.data;
					if (profile) {
						navigate(`/chat/${profileToChat.id}`);
					}
				});
			}
		}
	});

	console.log("profiles", profiles, timeLeft);
	useEffect(() => {
		localStorage.setItem("heartedProfiles", JSON.stringify(heartedProfiles));
	}, [heartedProfiles]);

	const handleHeartClick = async (profileId: string) => {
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
			setHeartedProfiles(heartedProfiles);
		}
	};

	const { emptyState } = useEmptyState({
		data: profiles,
		isError,
		error,
		noResultTitle: "No profiles available!",
		noResultSubText: "Try again later",
	});

	if (emptyState) {
		return emptyState;
	}

	return (
		<div className="page-container h-full !py-6">
			{isLoading ? (
				<div className="flex-column gap-4 w-full pt-4 pb-6">
					<div className="skeleton w-[80px] mx-auto h-6 rounded-sm mb-4" />

					{Array.from({ length: 3 }).map((_, idx) => (
						<PickLoader key={idx} />
					))}
				</div>
			) : (
				<>
					<div className="w-full flex-column gap-8 md:gap-12 pb-6">
						<h1 className="text-center">{timeLeft} s</h1>

						{/* TOP-5 PICKS */}
						<ul className="flex-column gap-6">
							{Array.from({ length: 3 }).map((profile: any, index) => (
								<li
									key={index}
									className="rounded-xl border bg-card shadow-card"
								>
									<div className="grid grid-cols-[1fr,_max-content] items-center gap-4 py-2.5 px-3 md:px-3.5 border-b border-input">
										<h3 className="max-sm:text-[0.9rem] max-sm:leading-[18px]">
											{profile?.about}, {profile?.location}
										</h3>
										<div
											className="badge md:text-[0.9rem] !font-medium"
											onClick={() =>
												setOpenProfileModal({
													open: true,
													profile: pick,
												})
											}
										>
											Know More
										</div>
									</div>

									<img
										src={pick.images[0] || images.media_1}
										alt={`${profile?.username}'s profile`}
										className="w-full h-[340px] md:h-[450px] object-center object-cover rounded-none overflow-hidden user-select-none"
									/>

									<div className="row-flex-btwn gap-4 py-2.5 px-3">
										<CustomIcon
											icon={FeaturedIcon}
											className=""
											iconSize={"md"}
										/>
										<CustomIcon
											icon={Star}
											iconSize={"md"}
											action={() => handleHeartClick(profile?.id)}
											className={
												heartedProfiles.includes(profile?.id)
													? "text-red-500"
													: ""
											}
										/>
									</div>
								</li>
							))}
						</ul>
					</div>

					<>
						{openProfileModal && openProfileModal.profile && (
							<Modal
								openModal={openProfileModal.open}
								setOpenModal={() =>
									setOpenProfileModal({
										open: false,
										profile: null,
									})
								}
								modalStyles=""
							>
								<div className="mt-3 mb-1 min-[500px]:px-3">
									<div className="flex-column items-center gap-5">
										<CustomIcon icon={FeaturedIcon} className="h-fit w-16" />

										<p className="max-w-[38ch] text-base text-center text-foreground-100 leading-6">
											Please note that you can only Learn more about one person
											per session. <br /> Are you sure you want to proceed to
											learn more about
										</p>
									</div>

									<CustomSubmit
										handleSubmit={() => {
											knowMoreMutation({
												profile_id: openProfileModal.profile!.id,
											}).then((res) => {
												const profile = res?.data;
												if (profile) {
													navigate(`/chat/${openProfileModal.profile!.id}`);
												}
											});
											setOpenProfileModal({ open: false, profile: null });
											dispatch(setCurrentHomeScreen("new"));
										}}
										handleClose={() =>
											setOpenProfileModal({ open: false, profile: null })
										}
									/>
								</div>
							</Modal>
						)}
					</>
				</>
			)}
		</div>
	);
};

export default FabulousFive;
