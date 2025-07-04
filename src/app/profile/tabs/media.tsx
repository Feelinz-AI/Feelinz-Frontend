import { Modal } from "@/components/ui/components/Modal";
import { Input } from "@/components/ui/input";
import { PlusIcon } from "@/constants/icons";
import {
	ChangeEvent,
	useCallback,
	useEffect,
	useMemo,
	useRef,
	useState,
} from "react";
import { BiChevronDown, BiChevronUp } from "react-icons/bi";
import {
	useCreateMedia,
	useGetUserMedia,
} from "@/server/actions/profile/useProfile";
import { useAppSelector } from "@/types";
import { authRoutes, validImageTypes } from "@/constants";
import { getMimeType } from "@/lib";
import { cn, showToast } from "@/lib/utils";
import { Link, useParams } from "react-router-dom";

import CustomIcon from "@/components/reuseables/CustomIcon";
import useEmptyState from "@/hooks/useEmptyState";
import useUser from "@/hooks/useUser";
import MediaActions from "./MediaActions";
import dayjs from "dayjs";
import advancedFormat from "dayjs/plugin/advancedFormat";
import CustomButton from "@/components/reuseables/CustomButton";
import useHandleImageUpload from "@/hooks/useHandleImageUpload";
import images from "@/constants/images";

dayjs.extend(advancedFormat);

type Props = {
	profileImage?: string;
	isMyProfile?: boolean;
};

function Media({ isMyProfile }: Props) {
	const { user_id } = useParams();
	const { screenSize } = useAppSelector((state) => state.appState);
	const { userInfo } = useUser();
	const objectUrlRef = useRef<string | null>(null);

	const [openModal, setOpenModal] = useState(false);
	const [activeImage, setActiveImage] = useState<MediaType | null>(null);
	const [currentIndex, setCurrentIndex] = useState(0);
	const [_file, setFile] = useState<File | null>(null);
	const { data, isLoading, isError, error } = useGetUserMedia(user_id!);
	const { mutateAsync: createMedia } = useCreateMedia();

	const { userMedia, canAddMedia } = useMemo(() => {
		// Initialize profile and cover picture objects
		// @ts-ignore
		const profile_pic: MediaType = {
			id: `avatar-${userInfo?.userId ?? ""}`,
			path: userInfo?.avatar ?? "",
			mime_type: userInfo?.avatar ? getMimeType(userInfo.avatar) : "image/png",
			tag: "avatar",
			created_at: userInfo?.created_at ?? "",
			updated_at: userInfo?.updated_at ?? "",
		};

		// @ts-ignore
		const cover_pic: MediaType = {
			id: `cover-${userInfo?.userId ?? ""}`,
			path: userInfo?.cover_pic ?? "",
			mime_type: userInfo?.cover_pic
				? getMimeType(userInfo.cover_pic)
				: "image/jpeg",
			tag: "cover",
			created_at: userInfo?.created_at ?? "",
			updated_at: userInfo?.updated_at ?? "",
		};

		// Combine media, ensuring no duplicates
		const fetchedMedia: MediaType[] = Array.isArray(data?.data)
			? data.data
			: [];
		const userMedia: MediaType[] = [];

		// Add profile picture if avatar exists and not already in fetchedMedia
		// if (
		// 	userInfo?.avatar &&
		// 	!fetchedMedia.some((media) => media.path === userInfo.avatar)
		// ) {
		// 	userMedia.push(profile_pic);
		// }
		// if (
		// 	userInfo?.cover_pic &&
		// 	!fetchedMedia.some((media) => media.path === userInfo.cover_pic)
		// ) {
		// 	userMedia.push(cover_pic);
		// }

		// Add fetched media
		userMedia.push(...fetchedMedia);

		// Limit check
		const canAddMedia = userMedia.length < 5;

		return {
			userMedia,
			canAddMedia,
		};
	}, [data?.data, userInfo]);

	const { handleUploadImage } = useHandleImageUpload({
		apiCallback: async (file) => {
			await createMedia({ file, type: "Media" });
		},
	});

	useEffect(() => {
		return () => {
			if (objectUrlRef.current) {
				URL.revokeObjectURL(objectUrlRef.current);
			}
		};
	}, []);

	const fileInputRef = useRef<HTMLInputElement>(null);
	const { emptyState } = useEmptyState({
		data: userMedia,
		isError,
		error,
		noResultTitle: "No media found",
		noResultSubText: isMyProfile
			? "Upload a media to see it here"
			: "This user has not uploaded any media yet",
		...(isMyProfile && {
			footerSection: (
				<>
					<label htmlFor={"add-media"} className="">
						<CustomButton
							title="Upload Media"
							onClick={() => fileInputRef.current?.click()}
						/>
					</label>

					<Input
						id={"add-media"}
						type="file"
						accept="image/png, image/jpeg, image/jpg"
						onChange={(event) => handleFileChange(event)}
						className="hidden"
						ref={fileInputRef}
					/>
				</>
			),
		}),
	});

	const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
		if (!canAddMedia) {
			showToast("info", "You can only upload 5 media");
			return;
		}
		const selectedFile = event.target.files?.[0];

		if (selectedFile) {
			if (!validImageTypes.includes(selectedFile.type)) {
				alert(`Invalid file type. Allowed: PNG, JPG, JPEG`);
				return;
			}

			if (objectUrlRef.current) {
				URL.revokeObjectURL(objectUrlRef.current);
			}

			const objectUrl = URL.createObjectURL(selectedFile);
			objectUrlRef.current = objectUrl;

			setFile(selectedFile);
			handleUploadImage(selectedFile);
		}
	};

	const loopThroughPostsUp = useCallback(async () => {
		const newIndex =
			currentIndex == 0 ? userMedia?.length - 1 : currentIndex - 1;
		setActiveImage(userMedia?.[newIndex]);
		setCurrentIndex(newIndex);
	}, [currentIndex]);

	const loopThroughPostsDown = useCallback(() => {
		const newIndex =
			currentIndex === userMedia?.length - 1 ? 0 : currentIndex + 1;
		setActiveImage(userMedia?.[newIndex]);
		setCurrentIndex(newIndex);
	}, [currentIndex]);

	const mediaName = userInfo?.selfie
		? new URL(userInfo.selfie).pathname.split("/").pop()
		: "No selfie uploaded";

	return (
		<>
			{isLoading ? (
				<div className="grid gap-x-3 gap-y-4 grid-cols-2 sm:grid-cols-[repeat(auto-fit,_minmax(190px,_1fr)]  [grid-auto-rows:_minmax(190px,_250px)]">
					{Array.from({ length: screenSize < 648 ? 2 : 4 }).map((_, idx) => (
						<div
							key={idx}
							className="relative skeleton size-full user-select-none pointer-events-auto"
						/>
					))}
				</div>
			) : (
				<div className="flex-column gap-8">
					{isMyProfile && (
						<div className="w-max flex-column items-center mx-auto">
							<Link
								to={authRoutes.VERIFY_PHOTO}
								className="text-center text-base"
								state={{ type: "selfie" }}
							>
								Upload selfie picture
							</Link>

							<span className="italic text-center break-words text-xs">
								{mediaName}
							</span>
						</div>
					)}

					{isError || userMedia.length === 0 ? (
						emptyState
					) : (
						<div className="media-container grid  gap-x-3 gap-y-4 grid-cols-2 sm:grid-cols-[repeat(auto-fit,_minmax(190px,_1fr)] [grid-auto-rows:_minmax(190px,_250px)]">
							{isMyProfile && (
								<div
									className="w-full bg-input grid place-items-center cursor-pointer"
									title={
										canAddMedia ? "Add media" : "Maximum 5 media files reached"
									}
								>
									<label htmlFor={"add-media"} className="">
										<CustomIcon icon={PlusIcon} iconSize={"lg"} />
									</label>

									<Input
										id={"add-media"}
										type="file"
										accept="image/png, image/jpeg, image/jpg"
										onChange={(event) => handleFileChange(event)}
										className="hidden"
									/>
								</div>
							)}

							{userMedia?.map((media: any, idx: number) => {
								const isUserMedia = media?.user_id === userInfo?.userId;

								return (
									<div
										key={idx}
										className={cn(
											"relative overflow-hidden user-select-none pointer-events-auto border border-neutral-100",
											!media?.path && "grid place-items-center"
										)}
									>
										<img
											src={media?.path || images.fallback_broken_image}
											className={cn(
												"object-cover",
												media?.path ? "size-full" : "w-[150px] h-fit"
											)}
											onClick={() => {
												setActiveImage(media);
												setCurrentIndex(idx);
												setOpenModal(true);
											}}
										/>

										{isUserMedia && !media?.tag && (
											<MediaActions media={media} />
										)}
									</div>
								);
							})}
						</div>
					)}
				</div>
			)}

			{openModal && activeImage && (
				<>
					<img
						className="fixed object-cover w-full z-[0] h-screen inset-0 md:left-[280px] bg-black/70"
						src={activeImage.path}
					/>

					<Modal
						openModal={openModal}
						setOpenModal={() => {
							setOpenModal(false);
							setActiveImage(null);
							setCurrentIndex(0);
						}}
						modalStyles="h-[480px] xl:h-[700px] !p-0 md:w-[480px] overflow-hidden"
						showCloseIcon
					>
						<>
							<div className="flex-column items-center p-3 bg-background min-h-[60px]">
								{/* {dayjs(activeImage?.created_at).format("MMMM Do, YYYY\nh:mm A")} */}

								<p className="text-center">
									{activeImage.created_at
										? dayjs(activeImage?.created_at).format("MMMM Do, YYYY")
										: "No Date"}
								</p>
								{activeImage?.created_at && (
									<p className="text-xs text-foreground-100">
										{dayjs(activeImage.created_at).format("h:mm A")}
									</p>
								)}
							</div>

							<div className="w-full h-[420px] xl:h-[520px] relative">
								<img
									src={activeImage.path}
									alt=""
									className="size-full object-cover absolute inset-0"
								/>

								<div className="absolute right-2 top-2 z-20 flex-column gap-3">
									<button onClick={() => loopThroughPostsUp()}>
										<CustomIcon
											iconBgVariant={"show-bg"}
											icon={BiChevronUp}
											iconColor={"white"}
											containerClassName="bg-gray-700 hover:bg-gray-800"
										/>
									</button>

									<button onClick={() => loopThroughPostsDown()}>
										<CustomIcon
											icon={BiChevronDown}
											iconBgVariant={"show-bg"}
											iconColor={"white"}
											containerClassName="bg-gray-700 hover:bg-gray-800"
										/>
									</button>
								</div>
							</div>
						</>
					</Modal>
				</>
			)}
		</>
	);
}

export default Media;
