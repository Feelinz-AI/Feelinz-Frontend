import { cn } from "@/lib/utils";
import { ChangeEvent, useCallback, useEffect, useMemo, useState } from "react";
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

import images from "@/constants/images";
import Bio from "./tabs/bio";
import Media from "./tabs/media";
import Reactions from "./tabs/reactions";
import CustomIcon from "@/components/reuseables/CustomIcon";
import AvatarWrapper from "@/components/ui/components/AvatarWrapper";
import useCropperImage from "@/hooks/useCropperImage";
import useUser from "@/hooks/useUser";
import useEmptyState from "@/hooks/useEmptyState";
import CustomAvatars from "@/components/reuseables/CustomAvatars";
import CustomButton from "@/components/reuseables/CustomButton";
import useCheckActiveChats from "@/hooks/useCheckActiveChats";
import "react-advanced-cropper/dist/style.css";

function TestProfile() {
	const {
		user_id,
		chat_id,
		"*": _extraPath,
	} = useParams<{
		user_id?: string;
		chat_id?: string;
		"*"?: string;
	}>();
	const {
		data: userProfile,
		isLoading,
		isError,
		error,
	} = user_id ? useGetThirdUserProfile(user_id) : useGetUserProfile();
	const { userInfo } = useUser();
	const navigate = useNavigate();

	const isMyProfile = useMemo(
		() =>
			userProfile?.id != null &&
			userInfo?.userId != null &&
			userProfile.id === userInfo.userId,
		[userProfile, userInfo]
	);

	const { state, search } = useLocation();
	const newChatRequest = state?.newChatRequest;

	const currentTab = useMemo(() => {
		const searchParams = new URLSearchParams(search);
		const tabParam = searchParams.get("tab");

		if (tabParam && ["bio", "media", "reactions"].includes(tabParam)) {
			// Only allow "bio" tab for profile owner
			if (tabParam === "bio" && !isMyProfile) {
				return "media";
			}
			return tabParam;
		}

		return state?.currentTab || (isMyProfile ? "bio" : "media");
	}, [search, state, isMyProfile]);

	const [file, setFile] = useState<File | null>(null);
	const [showCropperModal, setShowCropperModal] = useState(false);
	const [uploadedImage, setUploadedImage] = useState<string | null>(null);
	const [profileImage, setProfileImage] = useState<string | null>(
		userProfile?.avatar || userProfile?.selfie || images.fallback_profile
	);
	const [bannerImage, setBannerImage] = useState<string | null>(
		userProfile?.cover_pic!
	);
	const [targetImage, setTargetImage] = useState<
		"profileImage" | "bannerImage" | null
	>(null);

	const { mutateAsync: uploadImage } = useUploadImage();
	const { mutateAsync: acceptChatMutation, isPending: isAcceptChatLoading } =
		useAcceptChat();
	const { handleCheck, element } = useCheckActiveChats({
		callback: () => {
			if (newChatRequest && chat_id) {
				acceptChatMutation({ chat_id: chat_id })
					.then(() => navigate(`/chat/${chat_id}`))
					.catch((err: any) => {
						console.error("Failed to accept chat:", err);
					});
			} else {
				navigate(`/chat/${chat_id}`);
			}
		},
		isLoading: isAcceptChatLoading,
	});

	useEffect(() => {
		if (userProfile) {
			setProfileImage(userProfile.avatar);
			setBannerImage(userProfile.cover_pic);
		}
	}, [userProfile]);

	const { element: cropperModal } = useCropperImage({
		file,
		uploadedImage,
		target: targetImage,
		setFinalImage:
			targetImage === "profileImage" ? setProfileImage : setBannerImage,
		showCropperModal,
		apiCallback: useCallback(
			async (
				file: File,
				target?: "profileImage" | "bannerImage" | null
			): Promise<void> => {
				const type = target === "profileImage" ? "Profile" : "Cover";
				await uploadImage({
					file,
					type,
				});
			},
			[]
		),
		setShowCropperModal,
	});

	const handleFileChange = (
		event: ChangeEvent<HTMLInputElement>,
		target: "profileImage" | "bannerImage" | null
	) => {
		const selectedFile = event.target.files?.[0];

		if (selectedFile) {
			// const validTypes = ["image/png", "image/jpeg", "image/jpg"];
			// if (!validTypes.includes(selectedFile.type)) {
			// 	alert(`Invalid file type. Allowed: PNG, JPG, JPEG.`);
			// 	return;
			// }

			setFile(selectedFile);
			setTargetImage(target);
			setUploadedImage(URL.createObjectURL(selectedFile));
			setShowCropperModal(true);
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

	if (isLoading) {
		return <ProfileHeaderSkeleton />;
	}

	return (
		<>
			{/* BANNER */}
			<div className="relative h-[30vh] md:h-[35vh] max-h-[300px] flex overflow-hidden">
				<div
					className="flex w-full flex-grow bg-background-100 bg-origin-content bg-cover bg-no-repeat"
					style={{
						backgroundImage: `url('${
							// bannerImage || images.default_cover_image
							bannerImage
						}')`,
					}}
				/>

				{isMyProfile && (
					<label
						htmlFor="profileImage"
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
							id="profileImage"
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
					<div className="w-max pointer-events-auto -mt-12 md:-mt-14">
						<label htmlFor="profile_image">
							{profileImage ? (
								<AvatarWrapper
									src={profileImage}
									containerClassName={cn(
										"relative size-24 md:size-[140px] border",
										!isMyProfile ? "cursor-auto" : "cursor-pointer"
									)}
								/>
							) : (
								<CustomAvatars
									seed={
										userProfile?.first_name
											? `${userProfile?.first_name} ${userProfile?.last_name}`
											: ""
									}
									variant="initials"
									className="relative size-24 md:size-[140px] border"
								/>
							)}

							{isMyProfile && (
								<input
									type="file"
									id="profile_image"
									hidden
									className="hidden"
									accept="image/*"
									onChange={(e) => handleFileChange(e, "profileImage")}
								/>
							)}
						</label>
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

				<div className="row-flex-start w-max gap-1 md:ml-4 ml-3">
					<h2 className="font-bold">{userProfile?.first_name || "Unknown"}</h2>
					{userProfile?.paid && <CustomIcon icon={VerifiedIcon} />}
				</div>
			</div>

			<div className="max-w-2xl mx-auto py-8 px-3">
				<Tabs defaultValue={currentTab} className="">
					<TabsList
						className={cn(
							"grid w-full sm:max-w-max mx-auto",
							isMyProfile ? "grid-cols-3" : "grid-cols-2"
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
									<Bio userProfile={userProfile!} />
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

			{cropperModal}

			{element}
		</>
	);
}

export default TestProfile;
