import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { useAppDispatch, useAppSelector } from "@/types";
import { AttachFile, Emoji, Remove, Send } from "@/constants/icons";
import {
	ChangeEvent,
	FormEvent,
	KeyboardEvent,
	useEffect,
	useRef,
	useState,
} from "react";
import { setChatLog } from "@/redux/features/chatSlice";
import CustomIcon from "@/components/reuseables/CustomIcon";
import { wait } from "@/lib";
import data from "@emoji-mart/data";
import Picker from "@emoji-mart/react";
import useHandleClickOutside from "@/hooks/useHandleClickOutside";

function ChatInput() {
	// @ts-ignore
	const { chatLog, selectedChat } = useAppSelector((state) => state.chat);
	const { screenSize } = useAppSelector((state) => state.appState);
	// @ts-ignore
	const [files, setFiles] = useState<File[]>([]);
	const [preview, setPreview] = useState<string[]>([]);

	const [text, setText] = useState("");
	const [showEmoji, setShowEmoji] = useState(false);

	const { contentRef, triggerRef } = useHandleClickOutside({
		open: showEmoji,
		setOpen: setShowEmoji,
	});

	const dispatch = useAppDispatch();
	const textareaRef = useRef<HTMLTextAreaElement>(null!);

	useEffect(() => {
		if (text === "") {
			textareaRef && textareaRef.current.setAttribute("rows", "1");
		}
	}, [text]);

	const handleRemoveFile = (fileUrl: string) => {
		const index = preview.findIndex((url) => url === fileUrl);
		setPreview((prevFiles) => prevFiles.filter((_, i) => i !== index));
		setFiles((prevFiles) => prevFiles.filter((_, i) => i !== index));
	};

	const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
		const selectedFiles = event.target.files;

		if (!selectedFiles) return;

		const selectedFilesArray = Array.from(selectedFiles);
		const validFiles: File[] = [];
		const previewFiles: string[] = [];

		selectedFilesArray.forEach((file) => {
			previewFiles.push(URL.createObjectURL(file));
			validFiles.push(file);
		});

		if (validFiles.length > 0) {
			setPreview((prevFiles) => [...prevFiles, ...previewFiles]);
			setFiles((prevFiles) => [...prevFiles, ...validFiles]);
		}
	};

	const handleEmojiSelect = (emoji: any) => {
		const symbol = emoji.unified.split("_");
		const codeArray: number[] = symbol.map((sym: any) => parseInt(sym, 16));
		// symbol.forEach((sym: any) => codeArray.push(`0x${sym}`));

		const em = String.fromCodePoint(...codeArray);
		setText(text + em);
	};

	const handleSubmit = async (
		e: FormEvent<HTMLFormElement> | KeyboardEvent<HTMLTextAreaElement>
	) => {
		e.preventDefault();
		if (!text) return;

		const msg = text.trim();
		const chat = {
			type: "msg",
			message: msg,
			outgoing: "true",
			...(preview.length > 0 && { images: preview }),
			timestamp: Date.now(),
		};

		const newChatLog = [...chatLog, { ...chat, loading: true }];

		dispatch(setChatLog(newChatLog));

		setText("");
		setPreview([]);
		setFiles([]);

		// make http call
		try {
			// await sendMessageMutation(payload).unwrap();
			await wait(1000);

			// Create new array without loading field from the last message
			const updatedChatLog = newChatLog.map((msg: any, index: number) => {
				if (index === newChatLog.length - 1) {
					// Remove loading field from the last message
					const { loading, ...messageWithoutLoading } = msg;
					return messageWithoutLoading;
				}
				return msg;
			});

			dispatch(setChatLog([...updatedChatLog]));
		} catch (error: any) {
			const errorMsg = error?.response?.data?.message;

			const responseError = {
				type: "error",
				outgoing: "true",
				timestamp: Date.now(),
				error: true,
			};

			console.log(`Error:`, error, errorMsg);
			const errorArray = [...chatLog, responseError];
			dispatch(setChatLog(errorArray));
		}
	};

	const adjustTextAreaHeight = () => {
		if (textareaRef.current) {
			const textarea = textareaRef.current;

			// Reset height to calculate scroll height
			textarea.style.height = "auto";

			const lineHeight = parseInt(
				window.getComputedStyle(textarea).lineHeight,
				10
			);
			const maxHeight = lineHeight * 6; // Maximum height for 6 rows

			// Set the new height, capping at maxHeight
			textarea.style.height = `${Math.min(textarea.scrollHeight, maxHeight)}px`;

			// Toggle `overflowY` based on whether content exceeds maxHeight
			textarea.style.overflowY =
				textarea.scrollHeight > maxHeight ? "auto" : "hidden";
		}
	};

	const handleInputChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
		setText(e.target.value);
		adjustTextAreaHeight();
	};

	const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
		if (e.key === "Enter" && !e.shiftKey) {
			e.preventDefault();
			handleSubmit(e);
		}
	};

	return (
		<div
			className={cn(
				"chat-footer flex-column gap-3 mt-auto w-full py-2.5 md:pb-3.5 px-3 md:pl-4 md:pr-5 border-t border-border"
			)}
		>
			<Preview preview={preview} handleRemoveFile={handleRemoveFile} />

			<div className="flex items-end relative w-full gap-2.5 sm:gap-4">
				<>
					<CustomIcon
						icon={Emoji}
						title="emoji"
						ref={triggerRef}
						iconBgVariant={"show-bg"}
						iconSize={"sm"}
						iconBgColor={"grey"}
						action={() => setShowEmoji(!showEmoji)}
					/>

					{showEmoji && (
						<div
							ref={contentRef}
							className={cn(
								"showPicker absolute overflow-auto left-0",
								false ? "bottom-[130%]" : "bottom-[110%]"
							)}
						>
							<Picker
								ref={contentRef}
								data={data}
								emojiSize={18}
								emojiButtonSize={30}
								maxFrequentRows={0}
								previewPosition="top"
								perLine={screenSize >= 420 ? 12 : 8}
								navPosition="bottom"
								onEmojiSelect={handleEmojiSelect}
							/>
						</div>
					)}
				</>

				<div title="Attach Files" className="mb-0.5">
					<input
						type="file"
						id="file"
						className="hidden"
						multiple
						onChange={handleFileChange}
					/>

					<label htmlFor="file">
						<CustomIcon icon={AttachFile} className="size-5 sm:size-6" />
					</label>
				</div>

				<form className="row-flex w-full gap-4" onSubmit={handleSubmit}>
					<div className="w-full flex-1 bg-chat-background rounded-md py-2 px-3 ">
						<Textarea
							typeof="text"
							ref={textareaRef}
							value={text}
							onChange={handleInputChange}
							onKeyDown={handleKeyDown}
							placeholder="Message..."
							className="remove-scrollbar min-h-[30px] md:min-h-[60px] p-0 flex-1 resize-none !whitespace-pre-wrap shadow-none border-none"
						/>
					</div>

					<button
						type="submit"
						title="Send"
						// disabled={!selectedChat}
						className="disabled:cursor-not-allowed self-end mb-1"
					>
						<CustomIcon icon={Send} />
					</button>
				</form>
			</div>
		</div>
	);
}
export default ChatInput;

const Preview = ({
	preview,
	handleRemoveFile,
}: {
	preview: string[];
	handleRemoveFile: any;
}) => {
	return (
		<>
			{preview.length > 0 && (
				<div className="overflow-y-hidden overflow-x-auto remove-scrollbar">
					<div className="grid grid-flow-col [grid-auto-columns:_minmax(44px,_80px)] w-full gap-x-3">
						{preview.map((fileUrl, index) => (
							<div
								key={index}
								className="relative w-full h-16 user-select-none"
							>
								<img
									src={fileUrl}
									alt={`Uploaded preview ${index + 1}`}
									className="w-full h-full object-cover rounded-md"
								/>
								<button
									type="button"
									onClick={() => handleRemoveFile(fileUrl)}
									className="absolute top-1 right-1.5 bg-background rounded-full"
								>
									<Remove className="text-secondary size-4" />
								</button>
							</div>
						))}
					</div>
				</div>
			)}
		</>
	);
};
