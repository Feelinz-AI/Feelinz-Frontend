import { cn } from "@/lib/utils";
import { useRef } from "react";
import { getFileType } from "./previews";
import { BeatLoader } from "react-spinners";
import { DocumentIcon, FileIcon } from "@/constants/icons";
import dayjs from "dayjs";

function Chat({ chat }: { chat: MessageType }) {
	const you = chat?.outgoing;
	const isLoading = chat?.loading;

	const elemRef = useRef<HTMLDivElement>(null);

	return (
		<div
			ref={elemRef}
			className={cn(
				"group relative mb-5 flex w-full flex-col",
				you ? "items-end" : "items-start",
			)}
		>
			<div
				className={cn(
					"relative w-max max-w-[85%] sm:max-w-[75%] px-4 sm:px-5 py-3 sm:py-3.5",
					you
						? "rounded-2xl rounded-tr-sm bg-warning-bg text-foreground"
						: "rounded-2xl rounded-tl-sm bg-background-100 text-foreground",
					isLoading ? "py-2" : "",
				)}
			>
				{isLoading ? (
					<BeatLoader size={7} color={"var(--foreground-100)"} />
				) : (
					<>
						<p className="break-words text-sm sm:text-base leading-relaxed">
							{chat?.message}
						</p>

						{Array.isArray(chat?.attachments) &&
							chat?.attachments?.length > 0 &&
							chat.attachments.map((file: string | File, idx: number) => {
								return (
									<div
										key={idx}
										className="my-2 max-h-[180px] grid place-items-center overflow-hidden"
									>
										<AttachmentDisplay key={idx} file={file} />
									</div>
								);
							})}
					</>
				)}
			</div>

			<div
				className={cn(
					"mt-1 text-xs text-foreground-100 font-normal",
					you ? "text-right pr-1" : "text-left pl-1",
				)}
			>
				{you ? (
					<span>
						{chat?.timestamp
							? `${dayjs(chat.timestamp).format("h:mmA").toLowerCase()} · `
							: ""}
						Sent
					</span>
				) : (
					chat?.timestamp && dayjs(chat.timestamp).format("h:mmA").toLowerCase()
				)}
			</div>
		</div>
	);
}
export default Chat;

const AttachmentDisplay = ({ file }: { file: File | string }) => {
	const fileType = getFileType(file);
	const fileUrl = typeof file === "string" ? file : URL.createObjectURL(file);

	return (
		<>
			{/* Image Preview */}
			{fileType === "image" && (
				<img
					src={fileUrl}
					alt="Chat attachment"
					className="object-cover object-center rounded-md max-w-full h-auto"
				/>
			)}

			{/* Video Preview */}
			{fileType === "video" && (
				<video controls className="rounded-md w-full h-auto">
					<source src={fileUrl} type="video/mp4" />
				</video>
			)}

			{/* Audio Preview */}
			{fileType === "audio" && (
				<audio controls className="w-full">
					<source src={fileUrl} type="audio/mpeg" />
				</audio>
			)}

			{/* PDF Preview */}
			{fileType === "pdf" && (
				<a
					href={fileUrl}
					target="_blank"
					rel="noopener noreferrer"
					className="flex items-center justify-start gap-2 text-sm text-primary bg-gray-100 px-3 py-2 rounded-md"
				>
					<DocumentIcon className="size-6 text-gray-700" />
					View PDF
				</a>
			)}

			{/* Document (Word, Text, Other) */}
			{fileType === "document" && (
				<a
					href={fileUrl}
					target="_blank"
					rel="noopener noreferrer"
					className="flex items-center justify-start gap-2 text-sm text-primary bg-gray-100 px-3 py-2 rounded-md"
				>
					<FileIcon className="size-6 text-gray-700" />
					View Document
				</a>
			)}

			{/* Unsupported File */}
			{fileType === "unknown" && (
				<p className="text-xs text-muted p-1">Unsupported format</p>
			)}
		</>
	);
};
