import { useRef, useState, useCallback } from "react";
import { CloudUpload as UploadIcon, Camera } from "@/constants/icons";
import { cn } from "@/lib/utils";
import CustomButton from "@/components/reuseables/CustomButton";
import Webcam from "react-webcam";

function PhotoUpload() {
	const [file, setFile] = useState<any>(null);
	const [isVerifying, setIsVerifying] = useState(false);
	const [imgSrc, setImgSrc] = useState<{
		source: string;
		type: "selfie" | "profile";
	} | null>(null);

	const [verifyPhotoType, setVerifyPhotoType] = useState<"selfie" | "profile">(
		"profile"
	);
	const isUploadPhoto = verifyPhotoType === "profile";

	const fileInputRef = useRef<HTMLInputElement>(null);
	const webcamRef = useRef<Webcam>(null);

	const title = isUploadPhoto ? "Show your best side" : "Take a Selfie";
	const desc = isUploadPhoto
		? "Upload a photo to help others recognize you. A clear, smiling photo works best!"
		: "Use your camera to take a clear, centered photo for identity verification.";

	const capture = useCallback(() => {
		const imageSrc = webcamRef.current?.getScreenshot();
		if (imageSrc) {
			setImgSrc({
				source: imageSrc,
				type: verifyPhotoType,
			});
			// Convert base64 to file
			fetch(imageSrc)
				.then((res) => res.blob())
				.then((blob) => {
					const file = new File([blob], "selfie.jpg", { type: "image/jpeg" });
					setFile(file);
				});
		}
	}, [webcamRef]);

	const retake = () => {
		setImgSrc(null);
		setFile(null);
	};

	const handleVerifySubmit = async () => {
		setIsVerifying(true);

		const formData = new FormData();
		formData.append("file", file);
		formData.append("type", verifyPhotoType);

		try {
			// Your API call here
		} catch (error: any) {
			console.log(error);
		} finally {
			setIsVerifying(false);
		}
	};

	const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
		const selectedFile = e.target.files?.[0];
		if (selectedFile?.type.startsWith("image/")) {
			setFile(selectedFile);
			// Create preview URL
			const reader = new FileReader();
			reader.onloadend = () => {
				setImgSrc({
					source: reader.result as string,
					type: verifyPhotoType,
				});
			};
			reader.readAsDataURL(selectedFile);
		}
	};

	const videoConstraints = {
		width: 720,
		height: 720,
		facingMode: "user",
	};

	return (
		<>
			<div
				className={cn(
					"mt-3 md:mt-2 flex-column w-[80%] gap-4 relative overflow-hidden",
					isUploadPhoto &&
						"[mask-image:linear-gradient(to_right,transparent,black_0%,black_60%,transparent)]"
				)}
			>
				<div className="row-flex-btwn relative mx-auto w-[90%]">
					<span className="size-3 bg-secondary rounded-full clip-circle" />
					<span className="size-3 bg-secondary rounded-full clip-circle" />
					<span
						style={{
							background: isUploadPhoto
								? "linear-gradient(to right, black 20%, rgba(0, 0, 0, 0.2))"
								: "linear-gradient(to left, black 0%, rgba(0, 0, 0, 1))",
						}}
						className="absolute h-px w-[96%] top-1/2 -translate-y-1/2"
					/>
				</div>

				<div className="row-flex-btwn gap-4">
					<p
						className={cn("text-xs font-medium text-center cursor-pointer")}
						onClick={() => setVerifyPhotoType("profile")}
					>
						Profile Picture
					</p>
					<p
						className={cn("text-xs font-medium text-center cursor-pointer")}
						onClick={() => setVerifyPhotoType("selfie")}
					>
						Selfie Verification
					</p>
				</div>
			</div>

			<div className="flex-column items-center gap-0.5 mt-2.5">
				<h3 className="text-2xl text-center">{title}</h3>
				<p className="tracking-tighter text-center text-foreground-100 font-light">
					{desc}
				</p>
			</div>

			<div className="border-[2px] border-dashed border-[#121212] border-opacity-30 mt-2 w-[94%] max-w-[300px] h-[280px] lg:h-[310px] overflow-hidden rounded-lg p-6 relative">
				{isUploadPhoto ? (
					<div
						className="w-full h-full row-flex cursor-pointer hover:border-dotted transition duration-500"
						onClick={() => fileInputRef.current?.click()}
					>
						{imgSrc?.type === "profile" ? (
							<div className="flex-column items-center gap-1.5 w-full">
								<img
									src={imgSrc.source}
									alt="Preview"
									className="w-[248px] h-[250px] object-contain"
								/>
								<button
									onClick={(e) => {
										e.stopPropagation();
										retake();
									}}
									className="text-red-500 text-sm mt-2 font-semibold"
								>
									Remove
								</button>
							</div>
						) : (
							<>
								<input
									ref={fileInputRef}
									type="file"
									name="uploadFile"
									accept="image/*"
									className="hidden"
									onChange={handleFileUpload}
								/>

								<div className="flex-column items-center gap-2.5">
									<UploadIcon className="size-8" />
									<p className="badge !bg-secondary !text-[#fff] !px-5 !rounded-full capitalize mt-1">
										Browse
									</p>
									<p className="text-xs tracking-wide font-semibold text-center">
										<span className="text-red-600">*</span>
										File supported .png .jpg & .jpeg
									</p>
								</div>
							</>
						)}
					</div>
				) : (
					<div className="w-full h-full flex-column items-center">
						{imgSrc?.type === "selfie" ? (
							<div className="flex-column items-center gap-1">
								<img
									src={imgSrc.source}
									alt="Selfie preview"
									className="w-[248px] h-[250px]"
								/>
								<button onClick={retake} className="font-semibold text-red-500">
									Retake Photo
								</button>
							</div>
						) : (
							<>
								<Webcam
									audio={false}
									ref={webcamRef}
									screenshotFormat="image/jpeg"
									videoConstraints={videoConstraints}
									className="w-full h-full object-cover"
								/>
								<button
									onClick={capture}
									className="absolute bottom-2 left-1/2 -translate-x-1/2 bg-white rounded-full p-3"
								>
									<Camera className="size-6" />
								</button>
							</>
						)}
					</div>
				)}
			</div>

			{/* <div className="flex gap-4 mt-4">
				<CustomButton
					type="button"
					title="Upload Photo"
					className={cn("flex-1", isUploadPhoto && "!bg-primary")}
					variant={isUploadPhoto ? "default" : "outline"}
					onClick={() => setVerifyPhotoType("profile")}
				/>
				<CustomButton
					type="button"
					title="Take Selfie"
					className={cn("flex-1", !isUploadPhoto && "!bg-primary")}
					variant={!isUploadPhoto ? "default" : "outline"}
					onClick={() => setVerifyPhotoType("selfie")}
				/>
			</div> */}

			<CustomButton
				type="submit"
				title={
					isVerifying
						? "Verifying..."
						: isUploadPhoto
						? "Upload Photo"
						: "Take Selfie"
				}
				className="w-full mt-4"
				disabled={isVerifying || !file}
				onClick={handleVerifySubmit}
				isLoading={isVerifying}
			/>
		</>
	);
}

export default PhotoUpload;

// @ts-ignore
const VerificationFee = () => {
	return (
		<div className="flex-column items-center gap-4">
			<div className="flex-column mt-1 items-center gap-2">
				<h3 className="text-center text-lg">Verification Fee</h3>
				<p>A fee of ₦ 1000 is required to verify this account</p>
				<p>
					Please note that this will be fully refunded in 30 days, through our
					partners. This payment only serves as deterrent against spam, bot and
					low commitment users, enhancing community safety
				</p>
			</div>

			<CustomButton title="Proceed to payment" />
		</div>
	);
};
