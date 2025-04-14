import CustomIcon from "@/components/reuseables/CustomIcon";
import images from "@/constants/images";
import { Modal } from "@/components/ui/components/Modal";
import { PopoverComponent } from "@/components/ui/components/PopoverComponent";
import { Input } from "@/components/ui/input";
import { DotsVertical, PlusIcon } from "@/constants/icons";
import { ChangeEvent, useCallback, useEffect, useState } from "react";
import { BiChevronDown, BiChevronUp } from "react-icons/bi";
import useCropperImage from "@/hooks/useCropperImage";
import { useCreateMedia } from "@/server/actions/profile/useProfile";

const popoverList = ["Make profile picture", "Edit Image", "Delete"];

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
	const [openModal, setOpenModal] = useState(false);
	const [activeImage, setActiveImage] = useState<string | null>("");
	const [_, setCurrentIndex] = useState(0);
	const [file, setFile] = useState<File | null>(null);
	const [uploadedImage, setUploadedImage] = useState<string | null>(null);
	const [showCropperModal, setShowCropperModal] = useState(false);
	const [imagesList, setImagesList] = useState(imagesArray);
	const [newImage, setNewImage] = useState<string | null>(null);

	const { mutateAsync: createMedia } = useCreateMedia();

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

	useEffect(() => {
		if (newImage) {
			setImagesList((prev) => [newImage, ...prev]);
		}
	}, [newImage]);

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

	return (
		<>
			<div className="media-container grid grid-cols-2 sm:grid-cols-[repeat(auto-fit,_minmax(190px,_1fr)] [grid-auto-rows:_minmax(190px,_250px)] gap-x-3 gap-y-4">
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
							renderItem={(item) => <li className="popover-item">{item}</li>}
						/>
					</div>
				))}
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
						// modalStyles="h-[480px] xl:h-[700px] !p-0 md:w-[480px] md:!p-[calc(2rem_*_-1)] dialog-container overflow-hidden"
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
