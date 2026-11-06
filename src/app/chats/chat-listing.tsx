import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import images from "@/constants/images";

interface ChatListingProps {
	chats: UserChats[];
	onSelectChat?: (index: number, chatId: string) => void;
}

function formatCountdown(expiresAt: string | null) {
	if (!expiresAt) return "Expired";
	const diffMs = new Date(expiresAt).getTime() - Date.now();
	if (diffMs <= 0) return "Expired";
	const hours = Math.floor(diffMs / (1000 * 60 * 60));
	const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
	const seconds = Math.floor((diffMs % (1000 * 60)) / 1000);
	const pad = (n: number) => n.toString().padStart(2, "0");
	return `${pad(hours)}:${pad(minutes)}:${pad(seconds)} remaining`;
}

function ChatListing({ chats, onSelectChat }: ChatListingProps) {
	const [, setTick] = useState(0);

	useEffect(() => {
		const interval = setInterval(() => setTick((t) => t + 1), 1000);
		return () => clearInterval(interval);
	}, []);

	const maxSlots = 2;
	const occupiedSlots = Math.min(chats.length, maxSlots);
	const emptySlotsCount = Math.max(0, maxSlots - occupiedSlots);

	return (
		<div className="w-full h-full overflow-y-auto bg-background">
			<div className="max-w-md mx-auto px-4 py-8 sm:py-12 flex flex-col">
				<div className="text-center">
					<h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
						Chat
					</h1>
					<p className="text-sm text-foreground-100 mt-2 font-normal">
						Room for two. Attention for each.
					</p>
					<p className="text-xs sm:text-sm text-foreground-100 mt-6 mb-8 font-normal">
						{occupiedSlots} of {maxSlots} conversation slots.
					</p>
				</div>

				<div className="flex flex-col gap-6">
					{chats.slice(0, maxSlots).map((chat, idx) => {
						const isPending =
							chat.status === "pending" || chat.is_consented === false;
						const displayName =
							chat.other_user.first_name ||
							chat.other_user.name.split(" ")[0] ||
							chat.other_user.name;

						return (
							<div
								key={chat.chat_id}
								className="pb-6 border-b border-border/80 last:border-none"
							>
								<div className="flex items-start gap-4">
									<div className="size-16 sm:size-18 rounded-xl overflow-hidden flex-shrink-0 bg-background-100 border border-border/70 shadow-sm">
										<img
											src={chat.other_user.avatar || images.default_avatar}
											alt={displayName}
											className="size-full object-cover"
										/>
									</div>

									<div className="flex-1 min-w-0 pt-0.5">
										<h2 className="font-bold text-base sm:text-lg text-foreground leading-tight truncate">
											{displayName}
										</h2>

										<p className="text-sm text-foreground-100 leading-normal line-clamp-2 mt-1 font-normal break-words">
											{chat.last_message ||
												"Hello! What has been the best part of your day?"}
										</p>

										<p className="text-xs text-foreground-100 mt-1.5 font-normal">
											{isPending ? (
												<span className="text-foreground-100">
													The rest is hers.
												</span>
											) : (
												formatCountdown(chat.expires_at)
											)}
										</p>

										<Link
											to={`/chat/${chat.chat_id}`}
											onClick={() => onSelectChat?.(idx, chat.chat_id)}
											className="inline-block mt-3 font-bold text-sm text-foreground underline underline-offset-4 hover:opacity-80 transition-opacity"
										>
											Open Chat
										</Link>
									</div>
								</div>
							</div>
						);
					})}

					{Array.from({ length: emptySlotsCount }).map((_, idx) => (
						<div
							key={`empty-${idx}`}
							className="border border-dashed border-border/90 rounded-2xl p-8 sm:p-10 text-center bg-background/[0.02]"
						>
							<p className="text-sm sm:text-base text-foreground-100 font-normal">
								A little room for someone new.
							</p>
						</div>
					))}
				</div>
			</div>
		</div>
	);
}

export default ChatListing;

