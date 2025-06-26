import { useState } from "react";
type Props = {
	file: File | null;
	target?: "profileImage" | "bannerImage" | null;
	apiCallback: (
		file: File,
		target?: "profileImage" | "bannerImage" | null
	) => Promise<any>;
};

function useHandleImageUpload({ file, target, apiCallback }: Props) {
	const [isUpdating, setIsUpdating] = useState(false);

	const handleUploadImage = async () => {
		if (!file) {
			alert("You have no file");
			return;
		}
		setIsUpdating(true);

		try {
			await apiCallback(file, target);
		} catch (error) {
			console.log(error);
		} finally {
			setIsUpdating(false);
		}
	};

	return { isUpdating, handleUploadImage };
}

export default useHandleImageUpload;
