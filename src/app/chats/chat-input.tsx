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
		if (text === "" && textareaRef.current) {
			textareaRef.current.setAttribute("rows", "1");
		}
	}, [text]);

	const handleRemoveFile = (file: File) => {
		const index = files.findIndex((f) => f.name === file.name);
		setFiles((prevFiles) => prevFiles.filter((_, i) => i !== index));
	};

	const handleEmojiSelect = (emoji: { unified: string }) => {
		const symbol = emoji.unified.split("_");
		const codeArray: number[] = symbol.map((sym: string) => parseInt(sym, 16));

		const em = String.fromCodePoint(...codeArray);
		setText((prev) => prev + em);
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
		} catch (error: unknown) {
			const errorMsg = (error as Error)?.message;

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
				"chat-footer flex-column w-full py-3 px-4 sm:px-6 border-t border-border bg-background",
			)}
		>
			<div className="max-w-2xl mx-auto w-full flex flex-col gap-2 relative">
				<PreviewMedia preview={files} handleRemove={handleRemoveFile} />

				<div className="flex items-center justify-between text-xs sm:text-sm">
					<span className="font-medium text-foreground">Write a message</span>

					<div className="flex items-center gap-2 relative">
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
								className="showPicker absolute overflow-auto right-0 bottom-[120%] z-50 shadow-xl rounded-xl"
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
					</div>
				</div>

				<form className="flex flex-col gap-2 w-full" onSubmit={handleSubmit}>
					<div className="w-full rounded-xl border border-input-100 bg-background focus-within:border-primary focus-within:ring-1 focus-within:ring-primary transition-all p-3 shadow-xs">
						<Textarea
							ref={textareaRef}
							value={text}
							onChange={handleInputChange}
							onKeyDown={handleKeyDown}
							placeholder="Write a message..."
							className="remove-scrollbar w-full min-h-[50px] max-h-[110px] p-0 resize-none whitespace-pre-wrap shadow-none border-none bg-transparent text-sm text-foreground focus-visible:ring-0 leading-relaxed"
						/>
					</div>

					<button
						type="submit"
						title="Send"
						disabled={!activeChat || (!text.trim() && files.length === 0) || isSending}
						className="w-full bg-primary text-primary-foreground font-semibold py-2.5 sm:py-3 rounded-xl transition shadow-sm hover:opacity-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 active:scale-[0.99]"
					>
						{isSending ? (
							<LoadMoreIcon className="size-5 animate-spin" />
						) : (
							<span className="flex items-center gap-1.5">
								<CustomIcon icon={Send} className="size-4" />
								<span>Send</span>
							</span>
						)}
					</button>
				</form>
			</div>
		</div>
	);
}
export default ChatInput;
