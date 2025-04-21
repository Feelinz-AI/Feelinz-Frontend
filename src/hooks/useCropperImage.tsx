import { useState } from "react";
import { convertFileToUrl } from "@/lib";
import { Modal } from "@/components/ui/components/Modal";
import { Cropper } from "react-advanced-cropper";
import { CropperDimensionProps } from "@/types";
import useChangeUserImage from "./useChangeUserImage";
import CustomSubmit from "@/components/reuseables/CustomSubmit";

type Props = {
	file: File | null;
	uploadedImage: string | null;
	target?: "profileImage" | "bannerImage" | null;
	setFinalImage?: any;
	showCropperModal: boolean;
	apiCallback: (
		file: File,
		target?: "profileImage" | "bannerImage" | null
	) => Promise<any>;
	setShowCropperModal: React.Dispatch<React.SetStateAction<boolean>>;
};

function useCropperImage({
	file,
	uploadedImage,
	target,
	setFinalImage,
	showCropperModal,
	apiCallback,
	setShowCropperModal,
}: Props) {
	const [cropper, setCropper] = useState<CropperDimensionProps | null>(null);
	const [isUpdating, setIsUpdating] = useState(false);

	const cropAndUpdateImage = async () => {
		if (!file || !cropper) {
			alert("You have no file");
			return;
		}
		setIsUpdating(true);

		try {
			const finalFile = await useChangeUserImage(file, cropper);
			const image_url = convertFileToUrl(finalFile);

			await apiCallback(finalFile, target);

			// await createMedia({ file: finalFile, type: "Media" });

			// createMedia(formData, {
			// 	onSuccess: (data) => {
			// 		const image_url = convertFileToUrl(finalFile); // Or use data.url if API provides it
			// 		setFinalImage(image_url);
			// 		setShowCropperModal(false);
			// 	},
			// 	onError: (error) => {
			// 		console.error("[Crop and Update Error]", error);
			// 		alert("Failed to upload image");
			// 	},
			// });

			setFinalImage?.(image_url);
			setShowCropperModal(false);
		} catch (error) {
			console.log(error);
		} finally {
			setIsUpdating(false);
		}
	};

	const element = showCropperModal && (
		<Modal
			openModal={showCropperModal}
			setOpenModal={() => setShowCropperModal(false)}
			// modalStyles="max-h-[460px] !px-[calc(2rem_*_-1)] overflow-hidden"
			modalStyles="max-h-[460px] !px-0 overflow-hidden"
			showCloseIcon
		>
			<div className="pt-5">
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
						isLoading={isUpdating}
					/>
				</div>
			</div>
		</Modal>
	);

	return { element, cropAndUpdateImage };
}

export default useCropperImage;
