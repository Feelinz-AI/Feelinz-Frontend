import { cn } from "@/lib/utils";
import {
	ChangeEvent,
	Suspense,
	useCallback,
	useEffect,
	useMemo,
	useRef,
	useState,
} from "react";
import { parseAsString, useQueryState } from "nuqs";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { ChatIcon, EditIcon, VerifiedIcon } from "@/constants/icons";
import { ProfileHeaderSkeleton } from "@/components/fallback/SkeletonLoader";
import {
	useGetThirdUserProfile,
	useGetUserProfile,
	useUploadImage,
} from "@/server/actions/profile/useProfile";
import { useAcceptChat } from "@/server/actions/chat/useChat";
import { Modal } from "@/components/ui/components/Modal";

import images from "@/constants/images";
import Bio from "./tabs/bio";
import Media from "./tabs/media";
import Reactions from "./tabs/reactions";
import CustomIcon from "@/components/reuseables/CustomIcon";
import AvatarWrapper from "@/components/ui/components/AvatarWrapper";
import useUser from "@/hooks/useUser";
import useEmptyState from "@/hooks/useEmptyState";
import CustomAvatars from "@/components/reuseables/CustomAvatars";
import CustomButton from "@/components/reuseables/CustomButton";
import useCheckActiveChats from "@/hooks/useCheckActiveChats";
import useHandleImageUpload from "@/hooks/useHandleImageUpload";
import PublicProfileView from "./public-profile-view";
// import {
// 	mockDiscoveryProfiles,
// 	mockUser,
// 	mockUserChats,
// } from "@/constants/data";
import { getFullName } from "@/lib";

function ProfileContent() {
	const { user_id, chat_id } = useParams<{
		user_id?: string;
		chat_id?: string;
	}>();
	const { userInfo } = useUser();
	const navigate = useNavigate();

	const isConnectedView = Boolean(
		user_id && user_id !== "public" && user_id !== userInfo?.id,
	);

	const {
		data: thirdUserProfile,
		isLoading: isThirdLoading,
		isError: isThirdError,
		error: thirdError,
	} = useGetThirdUserProfile(isConnectedView && user_id ? user_id : "");

	const {
		data: ownUserProfile,
		isLoading: isOwnLoading,
		isError: isOwnError,
		error: ownError,
	} = useGetUserProfile();

	// const mockConnectedUser = useMemo(() => {
	// 	if (!isConnectedView) return null;
	// 	const foundInDiscovery = mockDiscoveryProfiles.find(
	// 		(p) => p.id === user_id || p.id === user_id,
	// 	);
	// 	if (foundInDiscovery) return foundInDiscovery;

	// 	const foundInChats = mockUserChats.find(
	// 		(c) => c.other_user.id === user_id || c.chat_id === chat_id,
	// 	);
	// 	if (foundInChats) {
	// 		return {
	// 			id: foundInChats.other_user.id,
	// 			first_name: foundInChats.other_user.first_name,
	// 			last_name: foundInChats.other_user.name.split(" ")[1] || "",
	// 			occupation: foundInChats.other_user.occupation,
	// 			avatar: foundInChats.other_user.avatar,
	// 			gender:
	// 				(foundInChats.other_user as { gender?: string })?.gender || "female",
	// 		} as Partial<UserType>;
	// 	}
	// 	return null;
	// }, [isConnectedView, user_id, chat_id]);

	// const fallbackOwnUser = useMemo(
	// 	() => (userInfo || mockUser) as UserType,
	// 	[userInfo],
	// );

	const userProfile = isConnectedView
		? thirdUserProfile
		: ownUserProfile || (userInfo as UserType);
	const isLoading = isConnectedView
		? isThirdLoading
		: isOwnLoading && !userInfo;
	const isError = isConnectedView ? isThirdError : isOwnError && !userInfo;

	// const userProfile = isConnectedView
	// 	? thirdUserProfile || mockConnectedUser
	// 	: ownUserProfile || fallbackOwnUser;
	// const isLoading = isConnectedView
	// 	? isThirdLoading && !mockConnectedUser
	// 	: isOwnLoading && !ownUserProfile && !fallbackOwnUser;
	// const isError = isConnectedView
	// 	? isThirdError && !mockConnectedUser
	// 	: isOwnError && !ownUserProfile && !fallbackOwnUser;
	const error = isConnectedView ? thirdError : ownError;

	const isMyProfile = useMemo(() => !isConnectedView, [isConnectedView]);

	const [viewParam, setViewParam] = useQueryState(
		"view",
		parseAsString.withOptions({ shallow: true }),
	);

	const isOwnPublicView = Boolean(
		user_id === "public" ||
		viewParam === "public" ||
		(user_id && user_id === userInfo?.id),
	);

	const isPublicProfileView = isConnectedView || isOwnPublicView;

	const resolvedProfile = userProfile;
	// const resolvedProfile = useMemo(() => {
	// 	if (isConnectedView) {
	// 		return userProfile || mockConnectedUser;
	// 	}
	// 	return userProfile || fallbackOwnUser;
	// }, [isConnectedView, userProfile, mockConnectedUser, fallbackOwnUser]);

	const { state } = useLocation();
	const newChatRequest = state?.newChatRequest;
	const defaultTab = isMyProfile ? "bio" : "media";
	const [tabParam, setTabParam] = useQueryState(
		"tab",
		parseAsString.withDefault(defaultTab).withOptions({ shallow: true }),
	);

	const activeTab = useMemo(() => {
		if (tabParam === "bio" && !isMyProfile) {
			return "media";
		}
		if (["bio", "media", "reactions"].includes(tabParam)) {
			return tabParam;
		}
		return defaultTab;
	}, [tabParam, isMyProfile, defaultTab]);

	const [profileImage, setProfileImage] = useState<string | null>(
		userProfile?.avatar || images.fallback_profile,
	);
	const [bannerImage, setBannerImage] = useState<string | null>(
		userProfile?.cover_pic || null,
	);

	const activeImage = useMemo(() => {
		if (viewParam === "banner") {
			return { type: "bannerImage" as const, path: bannerImage || "" };
		}
		if (viewParam === "avatar") {
			return { type: "profileImage" as const, path: profileImage || "" };
		}
		return null;
	}, [viewParam, bannerImage, profileImage]);

	const openModal = Boolean(activeImage);
	const fileInputRef = useRef<HTMLInputElement>(null);

	const { mutateAsync: uploadImage } = useUploadImage();
	const { mutateAsync: acceptChatMutation, isPending: isAcceptChatLoading } =
		useAcceptChat();
	const { handleCheck, element } = useCheckActiveChats({
		callback: () => {
			if (newChatRequest && chat_id) {
				acceptChatMutation({ chat_id: chat_id })
					.then(() => navigate(`/chat/${chat_id}`))
					.catch((err: unknown) => {
						void err;
					});
			} else {
				navigate(`/chat/${chat_id}`);
			}
		},
		isLoading: isAcceptChatLoading,
	});

	useEffect(() => {
		if (userProfile) {
			setProfileImage(userProfile.avatar || null);
			setBannerImage(userProfile.cover_pic || null);
		}
	}, [userProfile]);

	const { handleUploadImage } = useHandleImageUpload({
		apiCallback: useCallback(
			async (
				file: File,
				target?: "profileImage" | "bannerImage" | null,
			): Promise<void> => {
				const type = target === "profileImage" ? "Profile" : "Cover";
				await uploadImage({
					file,
					type,
				});
			},
			[uploadImage],
		),
	});

	const handleFileChange = (
		event: ChangeEvent<HTMLInputElement>,
		target: "profileImage" | "bannerImage" | null,
	) => {
		const selectedFile = event.target.files?.[0];

		if (selectedFile) {
			// const validTypes = ["image/png", "image/jpeg", "image/jpg"];
			// if (!selectedFile.type.startsWith("image/")) {
			// 	alert(`Invalid file type. Allowed: PNG, JPG, JPEG, WEBP`);
			// 	return;
			// }
			handleUploadImage(selectedFile, target);
		}
	};

	const isValidProfile =
		userProfile != null && Object.keys(userProfile).length > 0;
	const profileData = isValidProfile ? [userProfile] : [];

	const { emptyState } = useEmptyState({
		data: profileData,
		isError,
		error,
		noResultTitle: "No Profile",
		noResultSubText: "You don't have a profile yet.",
	});

	if (isPublicProfileView) {
		if (isLoading) {
			return <ProfileHeaderSkeleton />;
		}

		if (!resolvedProfile || emptyState) {
			return (
				<div className="page-container flex items-center justify-center min-h-[60vh]">
					{emptyState}
				</div>
			);
		}

		return (
			<PublicProfileView
				profile={resolvedProfile}
				isConnectedView={isConnectedView}
				chatId={chat_id}
				targetUserId={isConnectedView ? user_id : userInfo?.id}
			/>
		);
	}

	if (isLoading) {
		return <ProfileHeaderSkeleton />;
	}

	if (!resolvedProfile || emptyState) {
		return (
			<div className="page-container flex items-center justify-center min-h-[60vh]">
				{emptyState}
			</div>
		);
	}

	return (
		<>
			<>
				{/* BANNER */}
				<div className="relative h-[20vh] sm:h-[30vh] max-h-[250px] flex overflow-hidden">
					<div
						onClick={() => setViewParam("banner")}
						className="flex w-full flex-grow bg-background-100 bg-origin-content bg-center bg-cover bg-no-repeat"
						style={{
							backgroundImage: `url('${
								// bannerImage || images.default_cover_image
								bannerImage
							}')`,
						}}
					/>

					{isMyProfile && (
						<label
							htmlFor="bannerImage"
							className="absolute top-2 right-2 transition duration-200"
						>
							<CustomIcon
								icon={EditIcon}
								iconBgVariant={"show-bg"}
								iconColor={"white"}
								containerClassName="bg-black/60"
								className="size-5"
							/>

							<input
								type="file"
								id="bannerImage"
								hidden
								accept="image/*"
								onChange={(e) => handleFileChange(e, "bannerImage")}
							/>
						</label>
					)}
				</div>

				{/* CONTENT */}
				<div className="relative mx-3 md:ml-5 md:mr-5 flex-column gap-4">
					<div className="row-flex-btwn relative">
						<div
							className="w-max pointer-events-auto -mt-12 md:-mt-14 cursor-pointer"
							onClick={() => setViewParam("avatar")}
						>
							{profileImage ? (
								<AvatarWrapper
									src={profileImage ?? undefined}
									containerClassName={cn(
										"relative size-24 md:size-[140px] border",
										!isMyProfile ? "cursor-auto" : "cursor-pointer",
									)}
								/>
							) : (
								<CustomAvatars
									seed={getFullName(userProfile)}
									variant="initials"
									className="relative size-24 md:size-[140px] border"
								/>
							)}
						</div>

						{!isMyProfile && chat_id && !isError && (
							<CustomButton
								icon={ChatIcon}
								title="Chat"
								variant={"badge"}
								size={"badge"}
								className="-mt-[3rem] md:-mt-[5rem]"
								onClick={handleCheck}
								isLoading={isLoading}
							/>
						)}
					</div>

					<div className="flex-column  w-max  md:ml-4 ml-3">
						<div className="row-flex-start gap-1">
							<h2 className="font-bold">
								{userProfile?.first_name || "No Name"}
							</h2>
							{userProfile?.paid && <CustomIcon icon={VerifiedIcon} />}
						</div>

						{isMyProfile && (
							<button
								type="button"
								onClick={() => setViewParam("public")}
								className="text-xs sm:text-sm text-foreground underline underline-offset-4 hover:opacity-80 transition cursor-pointer text-left mt-0.5"
							>
								View Public Profile
							</button>
						)}

						{!isMyProfile && (
							<p className="text-sm">
								{userProfile?.occupation || "Unknown Occupation"}
							</p>
						)}
					</div>
				</div>

				<div className="max-w-2xl mx-auto py-8 px-3">
					<Tabs
						value={activeTab}
						onValueChange={(val) => setTabParam(val)}
						className=""
					>
						<TabsList
							className={cn(
								"grid w-full sm:max-w-max mx-auto",
								isMyProfile ? "grid-cols-3" : "grid-cols-2",
							)}
						>
							{isMyProfile && <TabsTrigger value="bio">Bio </TabsTrigger>}
							<TabsTrigger value="media">Media</TabsTrigger>
							<TabsTrigger value="reactions">Reactions</TabsTrigger>
						</TabsList>

						{/* BIO */}
						{isMyProfile && (
							<TabsContent value="bio">
								{!profileData.length || isError ? (
									emptyState
								) : (
									<div className="flex-column gap-4 mt-7">
										<Bio userProfile={userProfile as UserType} />
									</div>
								)}
							</TabsContent>
						)}

						{/* MEDIA */}
						<TabsContent value="media">
							<div className="mt-7">
								<Media isMyProfile={isMyProfile} />
							</div>
						</TabsContent>

						{/* REACTIONS */}
						<TabsContent value="reactions">
							<div className="flex-column mt-7">
								<Reactions isMyProfile={isMyProfile} />
							</div>
						</TabsContent>
					</Tabs>
				</div>

				{element}
			</>

			{openModal && activeImage && (
				<>
					{/* <img
						className="fixed object-cover w-full z-[0] h-screen inset-0 md:left-[280px] bg-black/70"
						src={activeImage.path}
					/> */}

					<Modal
						openModal={openModal}
						setOpenModal={() => setViewParam(null)}
						modalStyles="h-[480px] !p-0 md:w-[480px] overflow-hidden"
						showCloseIcon
					>
						<>
							<div className="flex-column items-center p-3 bg-background max-h-[45px]">
								<p className="text-center font-semibold">
									{activeImage.type === "bannerImage"
										? "Cover Picture"
										: "Profile Picture"}
								</p>
							</div>

							<div className="w-full h-full max-h-[440px] relative">
								<img
									src={activeImage.path}
									alt=""
									className="size-full object-cover absolute inset-0"
								/>

								{isMyProfile && (
									<>
										<label
											htmlFor={activeImage.type}
											className="cursor-pointer mt-2 absolute bottom-4 left-1/2 -translate-x-1/2"
										>
											<CustomButton
												variant="badge"
												title="Change"
												onClick={() => fileInputRef.current?.click()}
												className="!px-3.5 !py-1.5 !text-xs bg-accent"
											/>
										</label>

										<input
											type="file"
											id={activeImage.type}
											hidden
											className="hidden"
											accept="image/*"
											ref={fileInputRef}
											onChange={(e) => {
												handleFileChange(e, activeImage.type);
												setViewParam(null);
											}}
										/>
									</>
								)}
							</div>
						</>
					</Modal>
				</>
			)}
		</>
	);
}

function Profile() {
	return (
		<Suspense fallback={<ProfileHeaderSkeleton />}>
			<ProfileContent />
		</Suspense>
	);
}

export default Profile;
