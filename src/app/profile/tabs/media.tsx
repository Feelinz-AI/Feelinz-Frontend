import CustomSubmit from "@/components/reuseables/CustomSubmit";
import CustomIcon from "@/components/reuseables/CustomIcon";
import useChangeUserImage from "@/hooks/useChangeUserImage";
import images from "@/constants/images";
import { Modal } from "@/components/ui/components/Modal";
import { PopoverComponent } from "@/components/ui/components/PopoverComponent";
import { Input } from "@/components/ui/input";
import { DotsVertical, PlusIcon } from "@/constants/icons";
import { ChangeEvent, useCallback, useState } from "react";
import { convertFileToUrl } from "@/lib";
import { CropperDimensionProps } from "@/types";
import { Cropper } from "react-advanced-cropper";
import { BiChevronDown, BiChevronUp } from "react-icons/bi";
import "react-advanced-cropper/dist/style.css";

const popoverList = ["Make profile picture", "Edit Image", "Delete"];

const imagesList = [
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
	setProfileImage: React.Dispatch<React.SetStateAction<string>>;
};

function Media({ setProfileImage }: Props) {
	const [openModal, setOpenModal] = useState(false);
	const [activeImage, setActiveImage] = useState<string | null>("");
	const [_, setCurrentIndex] = useState(0);
	const [file, setFile] = useState<File | null>(null);
	const [showCropperModal, setShowCropperModal] = useState(false);
	const [cropper, setCropper] = useState<CropperDimensionProps | null>(null);
	const [isUpdating, setIsUpdating] = useState(false);
	const [uploadedImage, setUploadedImage] = useState<string | null>(null);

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

	const cropAndUpdateImage = async () => {
		if (!file || !cropper) return alert("You have no file");
		setIsUpdating(true);

		try {
			const finalFile = await useChangeUserImage(file, cropper);
			const image_url = convertFileToUrl(finalFile);

			setProfileImage(image_url);
			setShowCropperModal(false);
		} catch (error) {
			console.log(error);
		} finally {
			setIsUpdating(false);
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
						modalStyles="h-[480px] xl:h-[700px] md:w-[480px] !p-[calc(2rem_*_-1)] dialog-container overflow-hidden"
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
									className="size-full object-cover"
								/>

								<div className="absolute right-2 top-2 z-20 flex-column gap-3">
									<button onClick={() => loopThroughPostsUp()}>
										<CustomIcon
											iconBgVariant={"show-bg"}
											icon={BiChevronUp}
											iconSize={"md"}
											iconColor={"white"}
											containerClassName="bg-gray-700 hover:bg-gray-800"
										/>
									</button>

									<button onClick={() => loopThroughPostsDown()}>
										<CustomIcon
											icon={BiChevronDown}
											iconBgVariant={"show-bg"}
											iconSize={"md"}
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

			{showCropperModal && (
				<Modal
					openModal={showCropperModal}
					setOpenModal={() => setShowCropperModal(false)}
					modalStyles="max-h-[460px] !px-[calc(2rem_*_-1)] dialog-container overflow-hidden"
					showCloseIcon
				>
					<div className="pt-9">
						<Cropper
							stencilProps={{ aspectRatio: 1 }}
							className="h-[350px]"
							onChange={(cropperInstance) =>
								setCropper(cropperInstance.getCoordinates())
							}
							src={uploadedImage}
						/>

						<div className="border-t border-border w-full py-3 px-3">
							<CustomSubmit
								handleClose={() => setShowCropperModal(false)}
								handleSubmit={cropAndUpdateImage}
								containerStyles="w-max ml-auto mt-0 !grid grid-cols-[1fr_1fr]"
								loading={isUpdating}
							/>
						</div>
					</div>
				</Modal>
			)}
		</>
	);
}

export default Media;
