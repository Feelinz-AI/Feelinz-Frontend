import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { useAppDispatch, useAppSelector } from "@/types";
import { Emoji, Send } from "@/constants/icons";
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
import { useAuth } from "@/context/AuthContext";
import {
	getActiveChats,
	getStoredChatMessages,
	saveActiveChats,
	saveStoredChatMessages,
} from "@/constants/data";
import PreviewMedia from "./previews";
import data from "@emoji-mart/data";
import CustomIcon from "@/components/reuseables/CustomIcon";
import Picker from "@emoji-mart/react";
import useHandleClickOutside from "@/hooks/useHandleClickOutside";

function ChatInput({ activeChat }: { activeChat: UserChats }) {
	const { chatLog } = useAppSelector((state) => state.chat);
	const { screenSize } = useAppSelector((state) => state.appState);
	const [files, setFiles] = useState<File[]>([]);
	const [text, setText] = useState("");
	const [showEmoji, setShowEmoji] = useState(false);

	const isPending =
		activeChat?.status === "pending" || activeChat?.is_consented === false;
	const hasSentOpeningMessage = isPending && chatLog.some((m) => m.outgoing);
	const isLocked = hasSentOpeningMessage;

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
		e: FormEvent<HTMLFormElement> | KeyboardEvent<HTMLTextAreaElement>,
	) => {
		e.preventDefault();
		if (isLocked) return;
		const msg = text.trim();
		if (!msg && files.length === 0) return;

		const newMessage: MessageType = {
			type: "msg",
			id: `msg-${Date.now()}`,
			chat_id: activeChat.chat_id,
			message: msg,
			outgoing: true,
			incoming: false,
			timestamp: new Date().toISOString(),
			// ...(files.length > 0 && { attachments: files }),
		};

		const updatedChatLog = [...chatLog, newMessage];
		dispatch(setChatLog(updatedChatLog));

		// const stored = getStoredChatMessages(activeChat.chat_id);
		// const newApiMsg: MessageResponseType = {
		// 	id: Date.now(),
		// 	chat_id: activeChat.chat_id,
		// 	message: msg,
		// 	sender_id: user?.id || "usr-auth-001",
		// 	type: "text",
		// 	sender: {
		// 		id: user?.id || "usr-auth-001",
		// 		first_name: user?.first_name || "Tobi",
		// 	},
		// 	chat: {
		// 		id: activeChat.chat_id,
		// 		user_one: user?.id || "usr-auth-001",
		// 		user_two: activeChat.other_user.id,
		// 		status: activeChat.status,
		// 		expires_at: activeChat.expires_at,
		// 		created_at: activeChat.created_at,
		// 		updated_at: new Date().toISOString(),
		// 	},
		// 	created_at: new Date().toISOString(),
		// 	updated_at: new Date().toISOString(),
		// };
		// saveStoredChatMessages(activeChat.chat_id, [...stored, newApiMsg]);

		// const currentActiveChats = getActiveChats();
		// const updatedChats = currentActiveChats.map((c) =>
		// 	c.chat_id === activeChat.chat_id ? { ...c, last_message: msg } : c,
		// );
		// saveActiveChats(updatedChats);

		setText("");
		setFiles([]);

		try {
			await sendMessageMutation({
				chat_id: activeChat.chat_id,
				message: msg,
				// attachments: files.map((file) => URL.createObjectURL(file)),
			});
		} catch (error: unknown) {
			console.log("Send message mutation fallback:", error);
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
				10,
			);
			const maxHeight = lineHeight * 6;
			textarea.style.height = `${Math.min(textarea.scrollHeight, maxHeight)}px`;

			// Toggle `overflowY` based on whether content exceeds maxHeight
			textarea.style.overflowY =
				textarea.scrollHeight > maxHeight ? "auto" : "hidden";
		}
	};

	const handleInputChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
		if (isLocked) return;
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
				"chat-footer flex-column gap-3 mt-auto w-full py-3 px-3.5 md:pl-4 md:pr-5 border-t border-border bg-background",
			)}
		>
			<PreviewMedia preview={files} handleRemove={handleRemoveFile} />
			<form
				className="flex items-center relative w-full gap-4 min-w-0"
				onSubmit={handleSubmit}
			>
				<div className="self-end">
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
								"showPicker absolute overflow-auto left-0 z-50 shadow-xl rounded-xl",
								false ? "bottom-[130%]" : "bottom-[120%]",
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
				</div>

				<div
					className={cn(
						"min-w-0 flex-1 bg-chat-background border border-input-100 rounded-xl py-2 px-3 ",
						"focus-within:border-gray-300 focus-within:ring-1 focus-within:ring-gray-300 transition-all shadow-xs",
					)}
				>
					<Textarea
						ref={textareaRef}
						typeof="text"
						value={text}
						disabled={isLocked}
						onChange={handleInputChange}
						onKeyDown={handleKeyDown}
						placeholder={
							isPending
								? "Say hello the way you would in person."
								: "Write a message..."
						}
						className={cn(
							"min-w-0 min-h-[30px] md:min-h-[50px] max-h-[110px] p-0 flex-1 text-sm text-foreground leading-relaxed",
							"remove-scrollbar resize-none !whitespace-pre-wrap shadow-none border-none bg-transparent focus-visible:ring-0 disabled:cursor-not-allowed",
						)}
					/>
				</div>

				<button
					type="submit"
					title="Send"
					disabled={
						isLocked ||
						!activeChat ||
						(!text.trim() && files.length === 0) ||
						isSending
					}
					className={cn(
						"disabled:cursor-not-allowed self-end rounded-full size-8 grid place-items-center transition shadow-xs",
						isLocked || (!text.trim() && files.length === 0)
							? "bg-black/50 text-foreground/50 cursor-not-allowed"
							: "bg-primary text-foreground hover:opacity-95 active:scale-[0.99]",
					)}
				>
					<CustomIcon
						icon={Send}
						iconColor={"white"}
						className={cn("size-4 ml-1", !activeChat && "!cursor-not-allowed")}
					/>
				</button>
			</form>
		</div>
	);
}

export default ChatInput;

{
	/* // 	className={cn(
		// 		"chat-footer flex-column w-full py-3 px-4 sm:px-6 border-t border-border bg-background",
		// 	)}
		// >
		// 	<div className="max-w-2xl mx-auto w-full flex flex-col gap-2 relative">
		// 		<PreviewMedia preview={files} handleRemove={handleRemoveFile} />

		// 		<div className="flex items-center justify-between text-xs sm:text-sm">
		// 			<span className="font-medium text-foreground">Write a message</span>

		// 			<div className="flex items-center gap-2 relative">
		// 				<CustomIcon
		// 					icon={Emoji}
		// 					title="emoji"
		// 					ref={triggerRef}
		// 					iconBgVariant={"show-bg"}
		// 					iconSize={"sm"}
		// 					iconBgColor={"grey"}
		// 					action={() => setShowEmoji(!showEmoji)}
		// 				/>

		// 				{showEmoji && (
		// 					<div
		// 						ref={contentRef}
		// 						className="showPicker absolute overflow-auto right-0 bottom-[120%] z-50 shadow-xl rounded-xl"
		// 					>
		// 						<Picker
		// 							ref={contentRef}
		// 							data={data}
		// 							emojiSize={18}
		// 							emojiButtonSize={30}
		// 							maxFrequentRows={0}
		// 							previewPosition="top"
		// 							perLine={screenSize >= 420 ? 12 : 8}
		// 							navPosition="bottom"
		// 							onEmojiSelect={handleEmojiSelect}
		// 						/>
		// 					</div>
		// 				)}
		// 			</div>
		// 		</div>

		// 		<form className="flex flex-col gap-2 w-full" onSubmit={handleSubmit}>
		// 			<div className="w-full rounded-xl border border-input-100 bg-background focus-within:border-primary focus-within:ring-1 focus-within:ring-primary transition-all p-3 shadow-xs">
		// 				<Textarea
		// 					ref={textareaRef}
		// 					value={text}
		// 					disabled={isLocked}
		// 					onChange={handleInputChange}
		// 					onKeyDown={handleKeyDown}
		// 					placeholder={
		// 						isPending
		// 							? "Say hello the way you would in person."
		// 							: "Write a message..."
		// 					}
		// 					className="remove-scrollbar w-full min-h-[50px] max-h-[110px] p-0 resize-none whitespace-pre-wrap shadow-none border-none bg-transparent text-sm text-foreground focus-visible:ring-0 leading-relaxed disabled:cursor-not-allowed"
		// 				/>
		// 			</div>

		// 			<button
		// 				type="submit"
		// 				title="Send"
		// 				disabled={
		// 					isLocked ||
		// 					!activeChat ||
		// 					(!text.trim() && files.length === 0) ||
		// 					isSending
		// 				}
		// 				className={cn(
		// 					"w-full font-semibold py-2.5 sm:py-3 rounded-xl transition shadow-xs flex items-center justify-center text-sm sm:text-base",
		// 					isLocked || (!text.trim() && files.length === 0)
		// 						? "bg-amber-200/70 text-foreground/40 cursor-not-allowed"
		// 						: "bg-primary text-foreground hover:opacity-95 active:scale-[0.99]",
		// 				)}
		// 			>
		// 				{isSending ? (
		// 					<Loader2 className="size-5 animate-spin" />
		// 				) : (
		// 					<span className="flex items-center gap-1.5">
		// 						<CustomIcon icon={Send} className="size-4" />
		// 						<span>Send</span>
		// 					</span>
		// 				)}
		// 			</button>
		// 		</form>
		// 	</div>
		// </div> */
}
