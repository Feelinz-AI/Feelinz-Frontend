import CustomIcon from "@/components/reuseables/CustomIcon";
import images from "@/constants/images";
import { Modal } from "@/components/ui/components/Modal";
import { PopoverComponent } from "@/components/ui/components/PopoverComponent";
import { Input } from "@/components/ui/input";
import { DotsVertical, LoadMoreIcon, PlusIcon } from "@/constants/icons";
import {
	ChangeEvent,
	Fragment,
	useCallback,
	useEffect,
	useMemo,
	useState,
} from "react";
import { BiChevronDown, BiChevronUp } from "react-icons/bi";
import useCropperImage from "@/hooks/useCropperImage";
import {
	useCreateMedia,
	useDeleteMedia,
	useGetUserMedia,
	useMakeProfilePicture,
	useUpdateMedia,
} from "@/server/actions/profile/useProfile";
import { useInView } from "react-intersection-observer";
import useEmptyState from "@/hooks/useEmptyState";
import usePopoverActions from "@/hooks/usePopoverActions";
import InfoModal from "@/app/_components/info-modal";
import useUser from "@/hooks/useUser";

const popoverList = [
	{
		label: "Make profile picture",
		showLoader: true,
	},
	{
		label: "Edit Image",
	},
	{
		label: "Delete",
		showLoader: true,
	},
];

const imagesArray = [
	images.media_1,
	images.media_2,
	images.media_3,
	images.media_4,
	images.media_5,
	images.media_6,
	images.media_7,
];

type Props = {
	profileImage?: string;
};

function Media({}: Props) {
	const { ref, inView } = useInView({
		threshold: 0.1,
		rootMargin: "200px",
	});
	// @ts-ignore
	const { userInfo } = useUser();
	const [openModal, setOpenModal] = useState(false);
	const [activeImage, setActiveImage] = useState<string | null>("");
	const [_, setCurrentIndex] = useState(0);
	const [file, setFile] = useState<File | null>(null);
	const [uploadedImage, setUploadedImage] = useState<string | null>(null);
	const [showCropperModal, setShowCropperModal] = useState(false);
	const [imagesList, setImagesList] = useState(imagesArray);
	const [newImage, setNewImage] = useState<string | null>(null);

	const {
		data: userMedia,
		fetchNextPage,
		hasNextPage,
		isFetchingNextPage,
		isLoading,
		isError,
		error,
	} = useGetUserMedia();
	const { mutateAsync: createMedia } = useCreateMedia();
	// @ts-ignore
	const { mutateAsync: updateMedia, isPending: isUpdatingMedia } =
		useUpdateMedia();

	const { element: cropperModal } = useCropperImage({
		file,
		uploadedImage,
		setFinalImage: setNewImage,
		showCropperModal,
		apiCallback: async (file) => {
			await createMedia({ file, type: "Media" });
		},
		setShowCropperModal,
	});

	const flattenedUserMedia = useMemo(
		() => userMedia?.pages.flatMap((page: any) => page?.data?.data) || [],
		[userMedia]
	);

	console.log("USER MEDIA", userMedia);

	useEffect(() => {
		const loadNextPage = async () => {
			if (inView && hasNextPage && !isFetchingNextPage) {
				await fetchNextPage();
			}
		};

		loadNextPage();
	}, [inView, fetchNextPage, hasNextPage, isFetchingNextPage]);

	const { emptyState } = useEmptyState({
		data: flattenedUserMedia,
		isError,
		error,
		noResultTitle: "No media found",
		noResultSubText: "Upload a media to see it here",
	});

	const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
		const selectedFile = event.target.files?.[0];

		if (selectedFile) {
			const validTypes = ["image/png", "image/jpeg", "image/jpg", "video/mp4"];

			if (!validTypes.includes(selectedFile.type)) {
				alert(`Invalid file type. Allowed: PNG, JPG, JPEG, MP4.`);
				return;
			}

			setFile(selectedFile);
			setUploadedImage(URL.createObjectURL(selectedFile));
			setShowCropperModal(true);
		}
	};

	const loopThroughPostsUp = useCallback(() => {
		setCurrentIndex((prevIndex) => {
			const newIndex = prevIndex === 0 ? imagesList?.length - 1 : prevIndex - 1;
			setActiveImage(imagesList[newIndex]);
			return newIndex;
		});
	}, []);

	const loopThroughPostsDown = useCallback(() => {
		setCurrentIndex((prevIndex) => {
			const newIndex = prevIndex === imagesList?.length - 1 ? 0 : prevIndex + 1;
			setActiveImage(imagesList[newIndex]);
			return newIndex;
		});
	}, []);

	useEffect(() => {
		if (newImage) {
			setImagesList((prev) => [newImage, ...prev]);
		}
	}, [newImage]);

	return (
		<>
			<div className="media-container grid grid-cols-2 sm:grid-cols-[repeat(auto-fit,_minmax(190px,_1fr)] [grid-auto-rows:_minmax(190px,_250px)] gap-x-3 gap-y-4">
				{isLoading ? (
					Array.from({ length: 4 }).map((_, idx) => (
						<div
							key={idx}
							className="relative skeleton size-full user-select-none pointer-events-auto"
						/>
					))
				) : isError ? (
					emptyState
				) : flattenedUserMedia.length === 0 ? (
					emptyState
				) : (
					<>
						<div className="w-full bg-input grid place-items-center cursor-pointer">
							<label htmlFor={"add-media"} className="">
								<CustomIcon icon={PlusIcon} iconSize={"lg"} />
							</label>

							<Input
								id={"add-media"}
								type="file"
								accept="image/png, image/jpeg, image/jpg, video/mp4"
								onChange={(event) => handleFileChange(event)}
								className="hidden"
							/>
						</div>

						{userMedia?.pages?.map((page: any, pageIndex: number) => (
							<Fragment key={pageIndex}>
								{page?.data?.map((media: any, idx: number) => (
									<div
										key={idx}
										className="relative overflow-hidden user-select-none pointer-events-auto"
									>
										<img
											src={media?.path}
											className="object-cover size-full"
											onClick={() => {
												setActiveImage(media);
												setCurrentIndex(idx);
												setOpenModal(true);
											}}
										/>

										{/* {media?.user_id === userInfo?.userId && ( */}
										{true && <MediaActions media={media} />}
									</div>
								))}
							</Fragment>
						))}

						{imagesList.map((img, idx) => (
							<div
								key={idx}
								className="relative overflow-hidden user-select-none pointer-events-auto"
							>
								<img
									key={idx}
									src={img}
									className="object-cover size-full"
									onClick={() => {
										setActiveImage(img);
										setCurrentIndex(idx);
										setOpenModal(true);
									}}
								/>

								{/* {media?.user_id === userInfo?.userId && ( */}
								{true && <MediaActions media={{ id: "1" }} />}
							</div>
						))}

						{isFetchingNextPage && (
							<div ref={ref} className="w-full py-3 flex justify-center">
								<LoadMoreIcon className="size-6 animate-spin" />
							</div>
						)}
					</>
				)}
			</div>

			{openModal && (
				<>
					<img
						className="fixed object-cover w-full z-[0] h-screen inset-0 md:left-[280px] bg-black/70"
						src={activeImage!}
					/>

					<Modal
						openModal={openModal}
						setOpenModal={() => {
							setOpenModal(false);
							setActiveImage(null);
							setCurrentIndex(0);
						}}
						// modalStyles="h-[480px] xl:h-[700px] !p-0 md:w-[480px] md:!p-[calc(2rem_*_-1)] overflow-hidden"
						modalStyles="h-[480px] xl:h-[700px] !p-0 md:w-[480px] overflow-hidden"
						showCloseIcon
					>
						<>
							<div className="flex-column items-center p-3 bg-background">
								<p className="text-center">January 5th, 2025</p>
								<p className="text-xs text-foreground-100">8:18 AM</p>
							</div>

							<div className="w-full h-[420px] xl:h-[520px] relative">
								<img
									src={activeImage!}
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

			{cropperModal}
		</>
	);
}

export default Media;

const MediaActions = ({ media }: { media: any }) => {
	const { mutateAsync: deleteMedia, isPending: isDeleting } = useDeleteMedia();
	const {
		mutateAsync: makeProfilePicture,
		isPending: isUpdatingProfilePicture,
	} = useMakeProfilePicture();

	const [openModal, setOpenModal] = useState<
		"make-profile" | "delete-media" | false
	>(false);

	const onClickHandlers: { [index: number]: () => any } = {
		0: () => setOpenModal("make-profile"),
		1: () => null,
		2: () => setOpenModal("delete-media"),
	};

	const onClick = async (type: "make-profile" | "delete-media") => {
		try {
			if (type === "make-profile") {
				const data: UpdateMediaParams = {
					file: media?.path,
					type: "Profile",
					media_id: media?.id,
				};
				await makeProfilePicture(data);
			} else {
				await deleteMedia({ media_id: media?.id });
				setOpenModal(false);
			}
		} catch (error: any) {
			let message;
			if (type === "make-profile") {
				message = error?.message || "Failed to update image";
			} else {
				message = error?.message || "Failed to delete image";
			}
			console.log("Error", message);
		}
	};

	const { handleItemClick } = usePopoverActions({
		list: popoverList,
		onClickHandlers,
	});

	return (
		<>
			<PopoverComponent
				trigger={
					<div className="w-0">
						<CustomIcon
							icon={DotsVertical}
							iconBgVariant={"show-bg"}
							iconColor={"white"}
							className="size-7"
							containerClassName="bg-[#E7E7E74D] opacity-90 absolute top-2 right-2 size-8"
						/>
					</div>
				}
				triggerStyles="absolute top-0 right-0"
				list={popoverList}
				renderItem={(item, index) => (
					<li
						className="popover-item"
						onClick={() => handleItemClick(index, item?.showLoader)}
					>
						{item.label}
					</li>
				)}
			/>

			<>
				{openModal && (
					<Modal openModal={openModal === "make-profile"}>
						<InfoModal
							description="Are you sure you want to use this as your profile picture"
							action={() => onClick("make-profile")}
							isLoading={isUpdatingProfilePicture}
							closeModal={() => setOpenModal(false)}
						/>
					</Modal>
				)}

				{openModal && (
					<Modal openModal={openModal === "delete-media"}>
						<InfoModal
							description="Are you sure you want to delete this picture"
							action={() => onClick("delete-media")}
							isLoading={isDeleting}
							closeModal={() => setOpenModal(false)}
						/>
					</Modal>
				)}
			</>
		</>
	);
};
