import { useEffect, useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useLocation } from "react-router-dom";
import { ChatIcon, EditIcon, VerifiedIcon } from "@/constants/icons";
import { ProfileHeaderSkeleton } from "@/components/fallback/SkeletonLoader";

import images from "../../constants/images";
import Bio from "./tabs/bio";
import Media from "./tabs/media";
import Reactions from "./tabs/reactions";
import CustomButton from "@/components/reuseables/CustomButton";
import CustomIcon from "@/components/reuseables/CustomIcon";
import AvatarWrapper from "@/components/ui/components/AvatarWrapper";
import { cn } from "@/lib/utils";

const user = {
	banner: images.profile,
	name: "Blessing",
	avatar: images.avatar,
	description:
		"I am a very intelligent and smart lady, with a good character, I’m God fearing and hard working",
};

function Profile() {
	const isError = false;
	const isLoading = false;
	const isMyProfile = true;
	const { state } = useLocation();
	const { currentTab } = state || { currentTab: isMyProfile ? "bio" : "media" };
	const [profileImage, setProfileImage] = useState("");

	useEffect(() => {
		if (isError) {
		}
	}, [isError]);

	return (
		<>
			{isLoading ? (
				<ProfileHeaderSkeleton />
			) : (
				<>
					{/* BANNER */}
					<div className="relative h-[38vh] max-h-[200px] md:h-[45vh] md:max-h-[320px] flex overflow-hidden">
						<div
							className="flex w-full flex-grow bg-background-100 bg-cover bg-no-repeat bg-center bg-origin-content"
							style={{ backgroundImage: `url('${user.banner}')` }}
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
									containerClassName="bg-transparent"
								/>

								<input
									type="file"
									id="coverImage"
									hidden
									accept="image/*"
									// onChange={(e) => handleImgChange(e, "coverImg")}
								/>
							</label>
						)}
					</div>

					{/* CONTENT */}
					<div className="relative mx-3 md:ml-5 md:mr-5">
						<div className="row-flex-btwn gap-6 relative -mt-14">
							<label htmlFor="profileImage" className="">
								<AvatarWrapper
									src={profileImage || user.avatar}
									containerClassName={cn(
										"relative size-28 md:size-[140px] ",
										profileImage && "border-4 border-background"
									)}
								/>

								<input
									type="file"
									id="profileImage"
									hidden
									accept="image/*"
									// onChange={(e) => handleImgChange(e, "coverImg")}
								/>
							</label>

							{isMyProfile && (
								<CustomButton
									title="Edit"
									className="rounded-full !min-w-[100px] md:-mt-[28px] font-light"
									icon={ChatIcon}
								/>
							)}
						</div>

						<div className="row-flex-start w-max gap-1 mt-4 max-md:ml-1">
							<h2 className="font-bold">{user.name}</h2>
							<CustomIcon icon={VerifiedIcon} />
						</div>
					</div>

					<div className="max-w-2xl mx-auto mt-8 mb-8 px-3">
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
									<div className="flex-column gap-4 mt-7">
										<Bio />
									</div>
								</TabsContent>
							)}

							{/* MEDIA */}
							<TabsContent value="media">
								<div className="flex-column gap-4 mt-7 md:mt-12">
									<Media setProfileImage={setProfileImage} />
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
				</>
			)}
		</>
	);
}

export default Profile;
