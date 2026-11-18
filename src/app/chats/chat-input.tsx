import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { getFullName } from "@/lib";
import { useAppDispatch, useAppSelector } from "@/types";
import { Emoji, Send } from "@/constants/icons";
import {
	ChangeEvent,
	FormEvent,
	KeyboardEvent,
	useCallback,
	useEffect,
	useMemo,
	useRef,
	useState,
} from "react";
import { setChatLog } from "@/redux/features/chatSlice";
import { useSendMessage } from "@/server/actions/chat/useChat";
import useUser from "@/hooks/useUser";
import PreviewMedia from "./previews";
import data from "@emoji-mart/data";
import CustomIcon from "@/components/reuseables/CustomIcon";
import Picker from "@emoji-mart/react";
import useHandleClickOutside from "@/hooks/useHandleClickOutside";

interface ChatInputProps {
	activeChat: UserChats;
	isMessagesLoading?: boolean;
	chatMessages?: MessageResponseType[];
}

function ChatInput({
	activeChat,
	isMessagesLoading = false,
	chatMessages,
}: ChatInputProps) {
	const { chatLog } = useAppSelector((state) => state.chat);
	const { screenSize } = useAppSelector((state) => state.appState);
	const { userInfo } = useUser();
	const [files, setFiles] = useState<File[]>([]);
	const [text, setText] = useState("");
	const [showEmoji, setShowEmoji] = useState(false);

	const isPending =
		activeChat?.status === "pending" || activeChat?.is_consented === false;

	const activeChatMessages = useMemo(
		() => chatLog.filter((m) => m.chat_id === activeChat?.chat_id),
		[chatLog, activeChat?.chat_id],
	);

	const activeApiMessages = useMemo(
		() =>
			(chatMessages || []).filter(
				(m) => !m.chat_id || m.chat_id === activeChat?.chat_id,
			),
		[chatMessages, activeChat?.chat_id],
	);

	const isApiMessageOutgoing = useCallback(
		(m: MessageResponseType) => {
			if (!userInfo?.id) return false;
			return m?.sender?.id === userInfo.id;
		},
		[userInfo?.id],
	);

	const hasIncomingMessage =
		activeChatMessages.some((m) => m.incoming) ||
		(Boolean(userInfo?.id) &&
			activeApiMessages.some((m) => !isApiMessageOutgoing(m)));
	const hasOutgoingMessage =
		activeChatMessages.some((m) => m.outgoing) ||
		activeApiMessages.some(isApiMessageOutgoing);

	const hasSentOpeningMessage = isPending && hasOutgoingMessage;
	const userGender = userInfo?.gender?.toLowerCase();
	const isMale = userGender === "male";
	const isFemale = userGender === "female";
	const isMaleAutoIntro = isMale && isPending && !hasSentOpeningMessage;
	const isLocked = hasSentOpeningMessage;
	const isInputDisabled = isLocked || isMaleAutoIntro;

	const otherFirstName =
		(
			activeChat?.other_user?.first_name ||
			getFullName(activeChat?.other_user, "")
		)
			.trim()
			.split(/\s+/)[0] || "there";
	const myFirstName =
		(userInfo?.first_name || getFullName(userInfo, ""))
			.trim()
			.split(/\s+/)[0] || "";

	const maleStockMessage = myFirstName
		? `Hi ${otherFirstName}, my name is ${myFirstName}, nice to meet you.`
		: `Hi ${otherFirstName}, nice to meet you.`;
	const femaleReplyMessage = `Hi ${otherFirstName}, nice to meet you, too`;

	const { mutateAsync: sendMessageMutation, isPending: isSending } =
		useSendMessage();

	const { contentRef, triggerRef } = useHandleClickOutside({
		open: showEmoji,
		setOpen: setShowEmoji,
	});

	const dispatch = useAppDispatch();
	const textareaRef = useRef<HTMLTextAreaElement>(null!);
	const autoSentChatIdsRef = useRef<Set<string>>(new Set());
	const prefilledReplyChatIdsRef = useRef<Set<string>>(new Set());
	const prevChatIdRef = useRef<string | null>(null);

	useEffect(() => {
		if (text === "" && textareaRef.current) {
			textareaRef.current.setAttribute("rows", "1");
		}
	}, [text]);

	useEffect(() => {
		if (!activeChat?.chat_id) return;
		if (prevChatIdRef.current !== activeChat.chat_id) {
			prevChatIdRef.current = activeChat.chat_id;
			setText("");
		}
	}, [activeChat?.chat_id]);

	const sendAndAppendMessage = useCallback(
		async (msg: string) => {
			const newMessage: MessageType = {
				type: "text",
				id: `msg-${Date.now()}`,
				chat_id: activeChat.chat_id,
				message: msg,
				outgoing: true,
				incoming: false,
				timestamp: new Date().toISOString(),
			};

			dispatch(setChatLog([...chatLog, newMessage]));
			setText("");
			setFiles([]);

			try {
				await sendMessageMutation({
					chat_id: activeChat.chat_id,
					message: msg,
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
		},
		[activeChat?.chat_id, chatLog, dispatch, sendMessageMutation],
	);

	useEffect(() => {
		if (!activeChat?.chat_id || isMessagesLoading || !userInfo?.id) return;

		if (
			isMale &&
			isPending &&
			!hasOutgoingMessage &&
			!activeChat?.last_message &&
			!autoSentChatIdsRef.current.has(activeChat.chat_id)
		) {
			autoSentChatIdsRef.current.add(activeChat.chat_id);
			setText(maleStockMessage);
			void sendAndAppendMessage(maleStockMessage);
			return;
		}

		if (
			isFemale &&
			!isPending &&
			hasIncomingMessage &&
			!hasOutgoingMessage &&
			!prefilledReplyChatIdsRef.current.has(activeChat.chat_id)
		) {
			prefilledReplyChatIdsRef.current.add(activeChat.chat_id);
			setText(femaleReplyMessage);
		}
	}, [
		activeChat?.chat_id,
		activeChat?.last_message,
		femaleReplyMessage,
		hasIncomingMessage,
		hasOutgoingMessage,
		isFemale,
		isMale,
		isMessagesLoading,
		isPending,
		maleStockMessage,
		sendAndAppendMessage,
		userInfo?.id,
	]);

	const handleRemoveFile = (file: File) => {
		const index = files.findIndex((f) => f.name === file.name);
		setFiles((prevFiles) => prevFiles.filter((_, i) => i !== index));
	};

	const handleEmojiSelect = (emoji: { unified: string }) => {
		if (isInputDisabled) return;
		const symbol = emoji.unified.split("_");
		const codeArray: number[] = symbol.map((sym: string) => parseInt(sym, 16));

		const em = String.fromCodePoint(...codeArray);
		setText((prev) => prev + em);
	};

	const handleSubmit = async (
		e: FormEvent<HTMLFormElement> | KeyboardEvent<HTMLTextAreaElement>,
	) => {
		e.preventDefault();
		if (isInputDisabled) return;
		const msg = text.trim();
		if (!msg && files.length === 0) return;

		await sendAndAppendMessage(msg);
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
		if (isInputDisabled) return;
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
						action={() => {
							if (!isInputDisabled) setShowEmoji(!showEmoji);
						}}
					/>

					{showEmoji && (
						<div
							ref={contentRef}
							className="showPicker absolute overflow-auto left-0 bottom-[120%] z-50 shadow-xl rounded-xl"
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
						disabled={isInputDisabled}
						readOnly={isMaleAutoIntro}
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
						isInputDisabled ||
						!activeChat ||
						(!text.trim() && files.length === 0) ||
						isSending
					}
					className={cn(
						"disabled:cursor-not-allowed self-end rounded-full size-8 grid place-items-center transition shadow-xs",
						isInputDisabled || (!text.trim() && files.length === 0)
							? "bg-black/50 text-foreground/50 cursor-not-allowed"
							: "bg-black text-foreground hover:opacity-95 active:scale-[0.99]",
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
