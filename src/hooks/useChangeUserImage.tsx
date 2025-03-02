import Image from "image-js";

const useChangeUserImage = async (file: File, cropper: any) => {
	const x = cropper.left;
	const y = cropper.top;
	const width = cropper.width;
	const height = cropper.height;

	try {
		const response = await fetch(URL.createObjectURL(file));
		const imageBuffer = await response.arrayBuffer();

		const image = await Image.load(imageBuffer);
		const croppedImage = image.crop({ x, y, width, height });
		const resizedImage = croppedImage.resize({ width: 200, height: 200 });
		const blob = await resizedImage.toBlob();
		const arrayBuffer = await blob.arrayBuffer();
		const finalFile = new File([arrayBuffer], file.name, { type: blob.type });

		return finalFile;
	} catch (error) {
		throw error;
	}
};

export default useChangeUserImage;
