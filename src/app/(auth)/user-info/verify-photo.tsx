import { useRef, useState, useCallback, useMemo } from "react";
import { CloudUpload as UploadIcon, Camera } from "@/constants/icons";
import { cn } from "@/lib/utils";
import { useUploadImage } from "@/server/actions/profile/useProfile";
import { useLocation, useNavigate } from "react-router-dom";
import { MAX_FILE_SIZE, MAX_FILE_SIZE_MB } from "@/constants";
import CustomButton from "@/components/reuseables/CustomButton";
import BackArrow from "@/components/reuseables/BackArrow";
import Webcam from "react-webcam";
import useUser from "@/hooks/useUser";

interface ImageSource {
	source: string;
	type: "selfie" | "profile";
}

const videoConstraints = {
	width: { ideal: 720 },
	height: { ideal: 720 },
	facingMode: "user",
};

function PhotoUpload() {
	const navigate = useNavigate();
	const { userToken } = useUser();
	const { state } = useLocation();

	const photoType = state?.type || "profile";
	const navigateRoute =
		state?.from === "profile" ? `/profile?tab=media` : "/explore";

	const [file, setFile] = useState<File | null>(null);
	const [imgSrc, setImgSrc] = useState<ImageSource | null>(null);
	const [isLoggingOut, setIsLoggingOut] = useState(false);
	const [verifyPhotoType, setVerifyPhotoType] = useState<"selfie" | "profile">(
		photoType,
	);

	const handleBackToLogin = async () => {
		if (isLoggingOut) return;
		try {
			if (userToken) {
				navigate(navigateRoute, { replace: true });
				// setIsLoggingOut(true);
				// await handleLogout();
			} else {
				navigate(-1);
			}
		} catch {
			navigate("/signin");
		} finally {
			setIsLoggingOut(false);
		}
	};

	const { mutateAsync: verifySelfie, isPending } = useUploadImage();
	const fileInputRef = useRef<HTMLInputElement>(null);
	const webcamRef = useRef<Webcam>(null);

	const isUploadPhoto = verifyPhotoType === "profile";

	const { title, desc } = useMemo(
		() => ({
			title: isUploadPhoto ? "Show your best side" : "Take a Selfie",
			desc: isUploadPhoto
				? "Upload a photo to help others recognize you. A clear, smiling photo works best!"
				: "Use your camera to take a clear, centered photo for identity verification.",
		}),
		[isUploadPhoto],
	);

	const capture = useCallback(() => {
		try {
			const imageSrc = webcamRef.current?.getScreenshot();

			if (!imageSrc) {
				alert("Failed to capture image. Please try again.");
				return;
			}
			setImgSrc({
				source: imageSrc,
				type: verifyPhotoType,
			});

			// Convert base64 to file
			fetch(imageSrc)
				.then((res) => res.blob())
				.then((blob) => {
					if (blob.size > MAX_FILE_SIZE_MB) {
						alert(`Image size exceeds ${MAX_FILE_SIZE}MB limit.`);
						return;
					}
					const file = new File([blob], "selfie.jpg", { type: "image/jpeg" });
					setFile(file);
				})
				.catch(() => console.error("Error processing image."));
		} catch {
			console.error("An unexpected error occurred while capturing the image.");
		}
	}, [verifyPhotoType]);

	const retake = () => {
		setImgSrc(null);
		setFile(null);
		if (fileInputRef.current) {
			fileInputRef.current.value = "";
		}
	};

	const onSubmit = async () => {
		if (!file) {
			alert("Please select or capture an image.");
			return;
		}
		try {
			await verifySelfie({
				file,
				type: verifyPhotoType === "profile" ? "Profile" : "Selfie",
			});

			if (verifyPhotoType === "profile") {
				setVerifyPhotoType("selfie");
				retake();
			} else {
				navigate(navigateRoute, {
					replace: true,
				});
			}
		} catch (error: unknown) {
			console.log(error);
		}
	};

	const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
		const selectedFile = e.target.files?.[0];
		if (!selectedFile) return;

		// if (!selectedFile.type.startsWith("image/")) {
		// 	alert("Please upload a valid image file (.png, .jpg, .jpeg .webp ).");
		// 	return;
		// }

		if (selectedFile.size > MAX_FILE_SIZE_MB) {
			alert(`File size exceeds exceeds ${MAX_FILE_SIZE}}MB limit.`);
			return;
		}

		setFile(selectedFile);

		// Create preview URL
		const reader = new FileReader();
		reader.onloadend = () => {
			setImgSrc({
				source: reader.result as string,
				type: verifyPhotoType,
			});
		};
		reader.onerror = () => alert("Error reading file.");
		reader.readAsDataURL(selectedFile);
	};

	return (
		<>
			<div
				className={cn(
					"absolute left-4 top-2 w-full flex items-center gap-2 justify-start -mb-2",
					isLoggingOut && "pointer-events-none opacity-60",
				)}
			>
				<BackArrow disabled={isLoggingOut} onHandleGoBack={handleBackToLogin} />
			</div>

			<div
				className={cn(
					"mt-3 md:mt-2 flex-column w-[80%] gap-4 relative overflow-hidden",
					isUploadPhoto &&
						"[mask-image:linear-gradient(to_right,transparent,black_0%,black_60%,transparent)]",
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

			<div className="border-[2px] border-dashed border-border-variant/30 mt-2 w-[94%] h-[300px] lg:h-[310px] overflow-hidden rounded-lg px-6 py-3 relative">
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
									loading="lazy"
									className="w-[248px] h-[250px] object-contain"
								/>
								<button
									onClick={(e) => {
										e.stopPropagation();
										retake();
									}}
									className="text-red-500 text-sm font-semibold"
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
									<p className="badge !bg-secondary !text-white !px-5 !rounded-full capitalize mt-1">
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
									loading="lazy"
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
									onUserMediaError={() => alert("Camera access denied.")}
								/>
								<button
									onClick={capture}
									className="absolute bottom-2 left-1/2 -translate-x-1/2 bg-white rounded-full p-3 cursor-pointer"
								>
									<Camera className="size-6" title="Take Photo" />
								</button>
							</>
						)}
					</div>
				)}
			</div>

			<CustomButton
				type="submit"
				title={
					isLoggingOut
						? "Logging out..."
						: isPending
							? isUploadPhoto
								? "Uploading..."
								: "Verifying..."
							: isUploadPhoto
								? "Upload Photo"
								: "Upload Selfie"
				}
				isLoading={isLoggingOut}
				className="w-full mt-4"
				disabled={isPending || isLoggingOut || !file}
				onClick={onSubmit}
				aria-label="Submit Image"
			/>
		</>
	);
}

export default PhotoUpload;
