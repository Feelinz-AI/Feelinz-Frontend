import { Textarea } from "@/components/ui/textarea";
import { cn, showToast } from "@/lib/utils";
import { useAppDispatch, useAppSelector } from "@/types";
import { Emoji, LoadMoreIcon, Send } from "@/constants/icons";
import {
	ChangeEvent,
	FormEvent,
	KeyboardEvent,
	useEffect,
	useRef,
	useState,
} from "react";
import { setChatLog } from "@/redux/features/chatSlice";
import { useSendMessage } from "@/server/actions/chat/useChat";

import data from "@emoji-mart/data";
import CustomIcon from "@/components/reuseables/CustomIcon";
import Picker from "@emoji-mart/react";
import useHandleClickOutside from "@/hooks/useHandleClickOutside";
import PreviewMedia from "./previews";

function ChatInput({ activeChat }: { activeChat: UserChats }) {
	const { chatLog } = useAppSelector((state) => state.chat);
	const { screenSize } = useAppSelector((state) => state.appState);
	const [files, setFiles] = useState<File[]>([]);
	const [text, setText] = useState("");
	const [showEmoji, setShowEmoji] = useState(false);

	const { mutateAsync: sendMessageMutation, isPending: isSending } =
		useSendMessage();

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

	const handleRemoveFile = (file: File) => {
		const index = files.findIndex((f) => f.name === file.name);
		setFiles((prevFiles) => prevFiles.filter((_, i) => i !== index));
	};

	// @ts-ignore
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
		if (!text && files.length === 0) return;

		if (activeChat?.status === "pending") {
			showToast(
				"info",
				`${
					activeChat?.other_user?.first_name || "User"
				} is yet to provide consent`
			);
			setText("");
			setFiles([]);
			return;
		}

		const msg = text.trim();
		const chat = {
			type: "msg",
			message: msg,
			outgoing: "true",
			// ...(files.length > 0 && { attachments: files }),
			timestamp: Date.now(),
		};

		// const newChatLog = [...chatLog, { ...chat, loading: true }];
		const newChatLog = [...chatLog, chat];

		dispatch(setChatLog(newChatLog));

		setText("");
		setFiles([]);

		try {
			const payload = {
				chat_id: activeChat.chat_id,
				message: msg,
				// attachments: files.map((file) => URL.createObjectURL(file)),
			};
			await sendMessageMutation(payload);

			// if (res?.status !== 200)
			// 	throw new Error(res?.message || "Error sending message");

			// // Create new array without loading field from the last message
			// const updatedChatLog = newChatLog.map((msg: any, index: number) => {
			// 	if (index === newChatLog.length - 1) {
			// 		// Remove loading field from the last message
			// 		const { loading, ...messageWithoutLoading } = msg;
			// 		return messageWithoutLoading;
			// 	}
			// 	return msg;
			// });

			// dispatch(setChatLog([...updatedChatLog]));
		} catch (error: any) {
			const errorMsg = error?.message;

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
		if (e.key === "Enter" && !e.shiftKey && screenSize > 768) {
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
			<PreviewMedia preview={files} handleRemove={handleRemoveFile} />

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

				{/* <div title="Attach Files" className="">
					<input
						type="file"
						id="file"
						className="hidden"
						multiple
						onChange={handleFileChange}
					/>

					<label htmlFor="file">
						<CustomIcon
							icon={CameraIcon}
							iconBgVariant={"show-bg"}
							iconBgColor={"grey"}
							className="size-5 sm:size-6"
						/>
					</label>
				</div> */}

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
						disabled={!activeChat || isSending}
						className="disabled:cursor-not-allowed self-end bg-secondary rounded-full size-8 grid place-items-center"
					>
						{isSending ? (
							<LoadMoreIcon className="size-5 animate-spin" />
						) : (
							<CustomIcon
								icon={Send}
								iconColor={"white"}
								className={cn(
									"size-4 ml-1",
									!activeChat && "!cursor-not-allowed"
								)}
							/>
						)}
					</button>
				</form>
			</div>
		</div>
	);
}
export default ChatInput;
