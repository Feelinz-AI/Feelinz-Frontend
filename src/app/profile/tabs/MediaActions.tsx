import { Label } from "@/components/ui/label";
import {
	useDeleteMedia,
	useMakeProfilePicture,
	useUpdateMedia,
} from "@/server/actions/profile/useProfile";
import { PopoverComponent } from "@/components/ui/components/PopoverComponent";
import { DotsVertical, EditProfileIcon } from "@/constants/icons";
import { Modal } from "@/components/ui/components/Modal";
import { Input } from "@/components/ui/input";
import { ChangeEvent, useCallback, useEffect, useRef, useState } from "react";
import CustomIcon from "@/components/reuseables/CustomIcon";
import useCropperImage from "@/hooks/useCropperImage";
import usePopoverActions from "@/hooks/usePopoverActions";
import InfoModal from "@/app/_components/info-modal";

const popoverList = [
	{ label: "Make profile picture", showLoader: true },
	{ label: "Make as cover picture", showLoader: true },
	{ label: "Edit Image", showLoader: false },
	{ label: "Delete", showLoader: true },
];

const MediaActions = ({ media }: { media: any }) => {
	const { mutateAsync: deleteMedia, isPending: isDeleting } = useDeleteMedia();
	const {
		mutateAsync: makeProfilePicture,
		isPending: isUpdatingProfilePicture,
	} = useMakeProfilePicture();
	const { mutateAsync: updateMedia } = useUpdateMedia();

	const [openModal, setOpenModal] = useState<
		"make-profile" | "cover-image" | "delete-media" | "edit-image" | false
	>(false);
	const [file, setFile] = useState<File | null>(null);
	const [uploadedImage, setUploadedImage] = useState<string | null>(null);
	const [showCropperModal, setShowCropperModal] = useState(false);
	const objectUrlRef = useRef<string | null>(null);

	const { element: cropperModal } = useCropperImage({
		file,
		uploadedImage,
		showCropperModal,
		apiCallback: async (file) => {
			await updateMedia({ file, type: "Media", media_id: media.id });
			setOpenModal(false);
		},
		setShowCropperModal,
	});

	const handleFileChange = useCallback(
		(event: ChangeEvent<HTMLInputElement>) => {
			const selectedFile = event.target.files?.[0];
			if (!selectedFile) return;

			// const validTypes = ["image/png", "image/jpeg", "image/jpg"];
			// if (!validTypes.includes(selectedFile.type)) {
			// 	alert("Invalid file type. Allowed: PNG, JPG, JPEG.");
			// 	return;
			// }

			if (objectUrlRef.current) {
				URL.revokeObjectURL(objectUrlRef.current);
			}

			const objectUrl = URL.createObjectURL(selectedFile);
			objectUrlRef.current = objectUrl;

			setFile(selectedFile);
			setUploadedImage(objectUrl);
			setShowCropperModal(true);
		},
		[]
	);

	const onClickHandlers: { [index: number]: () => any } = {
		0: () => setOpenModal("make-profile"),
		1: () => setOpenModal("cover-image"),
		2: () => setOpenModal("edit-image"),
		3: () => setOpenModal("delete-media"),
	};
	const onClick = async (
		type: "make-profile" | "cover-image" | "delete-media"
	) => {
		try {
			if (type === "make-profile" || type === "cover-image") {
				const data = {
					media_id: media.id,
					type: (type === "make-profile" ? "avatar" : "cover_pic") as any,
				};
				const res = await makeProfilePicture(data);
				if (res?.status !== 200) throw new Error("Something went wrong");

				setOpenModal(false);
			} else {
				await deleteMedia({ media_id: media?.id });
				setOpenModal(false);
			}
		} catch (error: any) {}
	};

	const { handleItemClick } = usePopoverActions({
		list: popoverList,
		onClickHandlers,
	});

	useEffect(() => {
		return () => {
			if (objectUrlRef.current) {
				URL.revokeObjectURL(objectUrlRef.current);
			}
		};
	}, []);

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
							containerClassName="bg-background-100 opacity-80 absolute top-2 right-2 size-8"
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
							description={
								<>
									<span>
										Please note that to avoid catfishing and keep the community
										safe, you account will be suspended until admin verifies
										that your selfie picture and your profile picture still
										match. This process will be completed within 12 hours and
										your account.
									</span>
									<span className="block mt-2.5">
										Are you sure you want to proceed with the profile picture
										update?
									</span>
								</>
							}
							action={() => onClick("make-profile")}
							isLoading={isUpdatingProfilePicture}
							closeModal={() => setOpenModal(false)}
						/>
					</Modal>
				)}

				{openModal && (
					<Modal openModal={openModal === "cover-image"}>
						<InfoModal
							description="Are you sure you want to make this picture your cover image?"
							action={() => onClick("cover-image")}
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

				{openModal && (
					<Modal openModal={openModal === "edit-image"} title="Edit Image">
						<div className="pt-6 row-flex">
							<div className="relative group max-sm:mx-auto ">
								<img
									src={media.path}
									alt="profile"
									className="object-cover size-40 sm:size-44 rounded-full overflow-hidden"
								/>
								<Label
									htmlFor="editImage"
									className="cursor-pointer absolute bottom-0 right-5"
								>
									<EditProfileIcon className="size-8 sm:size-10" />
								</Label>

								<Input
									id="editImage"
									type="file"
									accept="image/png,image/jpeg,image/jpg"
									onChange={handleFileChange}
									className="hidden"
								/>
							</div>
						</div>

						<div className="flex justify-end pt-4">
							<button
								className="px-4 py-2 bg-gray-200 rounded"
								onClick={() => setOpenModal(false)}
							>
								Cancel
							</button>
						</div>
					</Modal>
				)}

				{cropperModal}
			</>
		</>
	);
};

export default MediaActions;
