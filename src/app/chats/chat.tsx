import { cn } from "@/lib/utils";
import { useRef } from "react";
import { getFileType } from "./previews";
import { BeatLoader } from "react-spinners";
import { DocumentIcon, FileIcon } from "@/constants/icons";
import dayjs from "dayjs";

function Chat({ chat }: { chat: any }) {
	const you = chat?.outgoing;
	const isLoading = chat?.loading;
	// @ts-ignore
	const error = chat?.error;

	const elemRef = useRef<HTMLDivElement>(null);

	return (
		<div
			ref={elemRef}
			className={`group relative mt-4 mb-8 flex w-full items-center first:mt-2 last:mb-7 ${
				you ? "flex-row-reverse you" : "flex-row other"
			} !justify-start`}
		>
			<div
				className={cn(
					"relative w-max max-w-[70%] lg:max-w-[50%] bg-opacity-80 px-4",
					you
						? "rounded-s-md rounded-ee-lg bg-chat-background text-foreground"
						: `bg-transparent border border-border text-foreground-100 rounded-r-md rounded-es-lg`,
					isLoading ? "py-1.5" : "py-2 pl-3"
				)}
			>
				{isLoading ? (
					<BeatLoader size={7} color={"#282828"} />
				) : (
					<>
						<p className={`break-words text-sm leading-5`}>{chat?.message}</p>

						{Array.isArray(chat?.attachments) &&
							chat?.attachments?.length > 0 &&
							chat.attachments.map((file: File, idx: number) => {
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
				className={`chat-timestamp absolute top-full mt-1.5 text-xs font-light text-foreground-100 ${
					you ? "right-2" : "left-2"
				}`}
			>
				{chat?.timestamp && dayjs(chat.timestamp).format("h:mmA").toLowerCase()}
			</div>

			{/* <p className="text-xs mt-1 opacity-70">
				{new Date(chat.timestamp).toLocaleTimeString()}
				{chat.status === "pending" && " (Pending)"}
			</p> */}
		</div>
	);
}
export default Chat;

const AttachmentDisplay = ({ file }: { file: File }) => {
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
