import { useRef, useState } from "react";
import { CloudUpload as UploadIcon } from "@/constants/icons";
import CustomButton from "@/components/reuseables/CustomButton";

function PhotoUpload() {
	const [file, setFile] = useState<any>(null);
	const [isVerifying, setIsVerifying] = useState(false);

	const fileInputRef = useRef<HTMLInputElement>(null);

	const handleVerifySubmit = async () => {
		setIsVerifying(true);

		try {
		} catch (error: any) {
			console.log(error);
		} finally {
			setIsVerifying(false);
		}
	};

	const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
		const selectedFile = e.target.files?.[0];

		if (
			selectedFile &&
			(selectedFile?.type === "text/csv" ||
				selectedFile?.type === "application/vnd.ms-excel")
		) {
			setFile(selectedFile);
		}
	};

	return (
		<>
			<div className="mt-3 md:mt-2 flex-column w-[80%] gap-4 relative overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_0%,black_60%,transparent)]">
				<div className="row-flex-btwn relative mx-auto w-[90%]">
					<span className="size-3 bg-secondary rounded-full clip-circle" />
					<span className="size-3 bg-secondary rounded-full clip-circle" />
					<span
						style={{
							background:
								"linear-gradient(to right, black 60%, rgba(0, 0, 0, 0.2))",
						}}
						className="absolute h-px w-[96%] top-1/2 -translate-y-1/2"
					/>
				</div>

				<div className="row-flex-btwn gap-4">
					<p className="text-xs font-medium text-center">Profile Picture</p>
					<p className="text-xs font-medium text-center">Selfie Verification</p>
				</div>
			</div>

			<div className="flex-column items-center gap-0.5 mt-7">
				<h3 className="text-2xl text-center">Show your best side</h3>
				<p className="tracking-tighter text-center text-foreground-100 font-light">
					Upload a photo to help others recognize you. A clear, smiling photo
					works best!
				</p>
			</div>

			<div
				className="border-[2px] border-dashed border-[#121212] border-opacity-20 mt-4 w-[94%] md:w-[80%] max-w-[350px] h-[280px] overflow-hidden rounded-lg p-6 row-flex cursor-pointer hover:border-dotted transition duration-500"
				onClick={() => fileInputRef.current?.click()}
			>
				{file ? (
					<div className="flex-column !items-center gap-1.5"></div>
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

			<CustomButton
				type="submit"
				title={isVerifying ? "Verifing..." : "Verify"}
				className="w-full mt-8"
				disabled={isVerifying}
				onClick={handleVerifySubmit}
				isLoading={isVerifying}
			/>
		</>
	);
}

export default PhotoUpload;
