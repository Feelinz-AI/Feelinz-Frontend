import { cn } from "@/lib/utils";
import { ChangeEvent, useCallback, useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useLocation } from "react-router-dom";
import { EditIcon, VerifiedIcon } from "@/constants/icons";
import { ProfileHeaderSkeleton } from "@/components/fallback/SkeletonLoader";

import images from "@/constants/images";
import Bio from "./tabs/bio";
import Media from "./tabs/media";
import Reactions from "./tabs/reactions";
import CustomIcon from "@/components/reuseables/CustomIcon";
import AvatarWrapper from "@/components/ui/components/AvatarWrapper";
import useCropperImage from "@/hooks/useCropperImage";
import "react-advanced-cropper/dist/style.css";
import {
	useGetUserProfile,
	useUploadImage,
} from "@/server/actions/profile/useProfile";
import useUser from "@/hooks/useUser";
import useEmptyState from "@/hooks/useEmptyState";

function Profile() {
	const { data: userProfile, isLoading, isError, error } = useGetUserProfile();
	const { userInfo } = useUser();

	const isMyProfile =
		userProfile?.id != null &&
		userInfo?.userId != null &&
		userProfile.id === userInfo.userId;

	const { state } = useLocation();
	const { currentTab } = state || { currentTab: isMyProfile ? "bio" : "media" };

	const [file, setFile] = useState<File | null>(null);
	const [showCropperModal, setShowCropperModal] = useState(false);
	const [uploadedImage, setUploadedImage] = useState<string | null>(null);
	const [profileImage, setProfileImage] = useState<string | null>(
		userProfile?.avatar!
	);
	const [bannerImage, setBannerImage] = useState<string | null>(
		userProfile?.cover_image!
	);
	const [targetImage, setTargetImage] = useState<
		"coverImage" | "bannerImage" | null
	>(null);

	const { mutateAsync: uploadImage } = useUploadImage();

	const { element: cropperModal } = useCropperImage({
		file,
		uploadedImage,
		setFinalImage:
			targetImage === "coverImage" ? setProfileImage : setBannerImage,
		showCropperModal,
		apiCallback: useCallback(async (file: File): Promise<void> => {
			await uploadImage({ file, type: "Profile" });
		}, []),
		setShowCropperModal,
	});

	const handleFileChange = (
		event: ChangeEvent<HTMLInputElement>,
		target: "coverImage" | "bannerImage" | null
	) => {
		const selectedFile = event.target.files?.[0];

		if (selectedFile) {
			const validTypes = ["image/png", "image/jpeg", "image/jpg"];
			if (!validTypes.includes(selectedFile.type)) {
				alert(`Invalid file type. Allowed: PNG, JPG, JPEG.`);
				return;
			}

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
		noResultSubText: "",
	});

	if (isLoading) {
		return <ProfileHeaderSkeleton />;
	}

	return (
		<>
			{/* BANNER */}
			<div className="relative h-[38vh] max-h-[200px] md:h-[45vh] md:max-h-[320px] flex overflow-hidden">
				<div
					className="flex w-full flex-grow bg-background-100 bg-cover bg-no-repeat bg-center bg-origin-content"
					style={{
						backgroundImage: `url('${bannerImage || images.profile}')`,
					}}
				/>

				{isMyProfile && (
					<label
						htmlFor="coverImage"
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
							id="coverImage"
							hidden
							accept="image/*"
							onChange={(e) => handleFileChange(e, "bannerImage")}
						/>
					</label>
				)}
			</div>

			{/* CONTENT */}
			<div className="relative mx-3 md:ml-5 md:mr-5 flex-column gap-4">
				<div className="relative -mt-14 w-max">
					<label htmlFor="profileImage" className="">
						<AvatarWrapper
							src={profileImage || images.default_avatar}
							containerClassName="relative size-28 md:size-[140px] border border-2"
						/>

						<input
							type="file"
							id="profileImage"
							hidden
							className="hidden"
							accept="image/*"
							onChange={(e) => handleFileChange(e, "coverImage")}
						/>
					</label>
				</div>

				<div className="row-flex-start w-max gap-1 md:ml-4 ml-3">
					<h2 className="font-bold">{userProfile?.first_name || "Unknown"}</h2>
					{userProfile?.is_verified === 1 && <CustomIcon icon={VerifiedIcon} />}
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
									<Bio userProfile={userProfile} />
								</div>
							)}
						</TabsContent>
					)}

					{/* MEDIA */}
					<TabsContent value="media">
						<div className="flex-column gap-4 mt-7 md:mt-12">
							<Media />
						</div>
					</TabsContent>

					{/* REACTIONS */}
					<TabsContent value="reactions">
						<div className="flex-column gap-4 mt-7">
							<Reactions />
						</div>
					</TabsContent>
				</Tabs>
			</div>

			{cropperModal}
		</>
	);
}

export default Profile;
