import { DocumentIcon, FileIcon, Remove } from "@/constants/icons";
import { cn } from "@/lib/utils";

interface PreviewMediaProps {
	preview: File[];
	handleRemove: (file: File) => void;
}

export const getFileType = (file: File | string) => {
	if (!file) return "unknown";
	try {
		const fileName = typeof file === "string" ? file : file.name;
		const extension = fileName.split(".").pop()?.toLowerCase();
		if (!extension) return "unknown";

		if (["jpg", "jpeg", "png", "gif", "webp"].includes(extension))
			return "image";
		if (["mp4", "webm", "ogg"].includes(extension)) return "video";
		if (["mp3", "wav", "aac", "ogg", "m4a"].includes(extension)) return "audio";
		if (["pdf"].includes(extension)) return "pdf";
		if (["doc", "docx", "txt"].includes(extension)) return "document";
	} catch {
		return "unknown";
	}
};
const PreviewMedia: React.FC<PreviewMediaProps> = ({
	preview,
	handleRemove,
}) => {
	if (preview.length === 0) return null;

	return (
		<div className="overflow-y-hidden overflow-x-auto remove-scrollbar">
			<div
				className={cn(
					"grid grid-flow-col w-full gap-x-3",
					"[grid-auto-columns:_minmax(44px,_120px)] "
				)}
			>
				{preview.map((file, index) => {
					const fileType = getFileType(file);
					const fileUrl =
						typeof file === "string" ? file : URL.createObjectURL(file);

					return (
						<div key={index} className="relative">
							{fileType === "image" && (
								<img
									src={fileUrl}
									alt="Preview"
									className="w-24 h-16 user-select-none rounded-md object-contain"
								/>
							)}

							{fileType === "video" && (
								<video controls className="w-full h-full rounded-md">
									<source src={fileUrl} type="video/mp4" />
								</video>
							)}

							{fileType === "audio" && (
								<audio controls className="w-full">
									<source src={fileUrl} type="audio/mpeg" />
								</audio>
							)}

							{fileType === "pdf" && (
								<a
									href={fileUrl}
									target="_blank"
									rel="noopener noreferrer"
									className="flex flex-col items-center text-sm text-primary"
								>
									<DocumentIcon className="size-6" />
									PDF File
								</a>
							)}

							{fileType === "document" && (
								<a
									href={fileUrl}
									target="_blank"
									rel="noopener noreferrer"
									className="flex flex-col items-center text-sm text-primary"
								>
									<FileIcon className="size-6" />
									Document
								</a>
							)}

							{fileType === "unknown" && (
								<p className="text-xs text-muted p-1">Unsupported format</p>
							)}

							<button
								type="button"
								onClick={() => handleRemove(file)}
								className="absolute top-1 right-1.5 bg-background rounded-full"
							>
								<Remove className="text-secondary size-4" />
							</button>
						</div>
					);
				})}
			</div>
		</div>
	);
};

export default PreviewMedia;
