import { showToast } from "@/lib/utils";
import { useState } from "react";
import { toast } from "sonner";
type Props = {
	target?: "profileImage" | "bannerImage" | null;
	apiCallback: (
		file: File,
		target?: "profileImage" | "bannerImage" | null
	) => Promise<any>;
};

function useHandleImageUpload({ apiCallback }: Props) {
	const [isUpdatingImage, setIsUpdating] = useState(false);

	const handleUploadImage = async (
		file: File | null,
		target?: "profileImage" | "bannerImage" | null
	) => {
		if (!file) {
			alert("You have no file");
			return;
		}
		setIsUpdating(true);
		showToast("loading", "Uploading image...");

		try {
			await apiCallback(file, target);
			// const myPromise = apiCallback(file, target);
			// await toast.promise(myPromise, {
			// 	loading: "Uploading image...",
			// 	success: (_res) => {
			// 		return `Image has been uploaded successfully`;
			// 	},
			// 	error: "Error"
			// });
		} catch (error) {
			console.log(error);
		} finally {
			setIsUpdating(false);
			toast.dismiss();
		}
	};

	return { isUpdatingImage, handleUploadImage };
}

export default useHandleImageUpload;
