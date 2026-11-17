import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import images from "@/constants/images";
import {
	// defaultMockViews,
	getActiveChats,
	getHiddenReactionIds,
	saveActiveChats,
	updateNotificationStatus,
} from "@/constants/data";
import { useGetUserReactions } from "@/server/actions/profile/useProfile";
import { Modal } from "@/components/ui/components/Modal";
import { Close } from "@/constants/icons";
import CustomIcon from "@/components/reuseables/CustomIcon";

interface PublicProfileViewProps {
	profile: Partial<UserType> | null;
	isConnectedView: boolean;
	chatId?: string;
	targetUserId?: string | null;
	isIncomingRequest?: boolean;
	notificationId?: string;
}

export default function PublicProfileView({
	profile,
	isConnectedView,
	chatId,
	targetUserId,
	isIncomingRequest,
	notificationId,
}: PublicProfileViewProps) {
	const navigate = useNavigate();
	const location = useLocation();

	const [showMakeRoomModal, setShowMakeRoomModal] = useState(false);
	const [oldestActiveChat, setOldestActiveChat] = useState<UserChats | null>(
		null,
	);

	const [hiddenIds, setHiddenIds] = useState<string[]>(() =>
		getHiddenReactionIds(),
	);

	useEffect(() => {
		const handleUpdate = () => {
			setHiddenIds(getHiddenReactionIds());
		};
		window.addEventListener("feelinz_reactions_updated", handleUpdate);
		return () =>
			window.removeEventListener("feelinz_reactions_updated", handleUpdate);
	}, []);

	const { data: userReactionsData } = useGetUserReactions(
		targetUserId || undefined,
	);

	const views: PublicViewItem[] = useMemo(() => {
		const flattened =
			userReactionsData?.pages?.flatMap(
				(page: { data?: { data?: unknown[] } }) => page?.data?.data || [],
			) || [];

		let rawViews: PublicViewItem[];
		if (flattened.length > 0) {
			rawViews = (
				flattened as Array<{
					id: string | number;
					type?: string;
					article?: {
						title?: string;
						caption?: string;
						content?: string;
						channel?: { name?: string };
					};
				}>
			).map((item) => ({
				id: String(item.id),
				type: item.type === "unlike" ? "disliked" : "liked",
				channelName: item.article?.channel?.name || "",
				title: item.article?.title || "",
				caption:
					item.article?.caption ||
					(item.article?.content
						? item.article.content.slice(0, 110) + "..."
						: ""),
			}));
		} else {
			// rawViews = defaultMockViews;
			rawViews = [];
		}

		return rawViews.filter((view) => !hiddenIds.includes(view.id));
	}, [userReactionsData, hiddenIds]);

	const displayName =
		profile?.first_name || (profile as { name?: string })?.name || "Unknown";

	const displayOccupation = profile?.occupation || "";

	const displayPhoto =
		profile?.avatar || profile?.selfie || images.fallback_profile;

	const allChats = getActiveChats();
	const existingChat = chatId
		? allChats.find((c) => c.chat_id === chatId)
		: null;
	const isAlreadyActiveInChat = existingChat?.status === "active";

	const isRequestMode =
		isConnectedView &&
		(!isAlreadyActiveInChat ||
			Boolean(
				isIncomingRequest ||
				location.state?.isIncomingRequest ||
				location.state?.newChatRequest,
			));

	const targetChatId =
		chatId ||
		existingChat?.chat_id ||
		`chat-disc-${profile?.id?.replace("usr-disc-", "") || "008"}`;

	const handleBackToChat = () => {
		if (chatId) {
			navigate(`/chat/${chatId}`);
		} else {
			navigate("/chat");
		}
	};

	const activateChat = (shouldExpireOldest: boolean = false) => {
		const currentChats = getActiveChats();
		let baseChats = currentChats;

		if (shouldExpireOldest && oldestActiveChat) {
			baseChats = currentChats.map((c) =>
				c.chat_id === oldestActiveChat.chat_id
					? { ...c, status: "expired" as const }
					: c,
			);
		}

		const existingIndex = baseChats.findIndex(
			(c) => c.chat_id === targetChatId,
		);

		let finalChats: UserChats[];
		if (existingIndex >= 0) {
			finalChats = baseChats.map((c, i) =>
				i === existingIndex
					? { ...c, status: "active" as const, is_consented: true }
					: c,
			);
		} else {
			const newChat: UserChats = {
				chat_id: targetChatId,
				status: "active",
				is_consented: true,
				last_message:
					"Hello! What is one small thing that made you smile today?",
				created_at: new Date().toISOString(),
				expires_at: new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString(),
				other_user: {
					id: profile?.id || targetUserId || "usr-disc-008",
					name: displayName,
					first_name: displayName,
					occupation: displayOccupation,
					location:
						(profile as { location?: string })?.location || "Lagos, Nigeria",
					avatar: displayPhoto,
				},
			};
			finalChats = [newChat, ...baseChats];
		}

		saveActiveChats(finalChats);

		const activeNotifId = notificationId || location.state?.notificationId;
		if (activeNotifId) {
			updateNotificationStatus(activeNotifId, "accepted");
		} else {
			const notifs = getActiveChats();
			void notifs;
		}

		if (typeof window !== "undefined") {
			const msgKey = `feelinz_msgs_${targetChatId}`;
			const existingMsgs = localStorage.getItem(msgKey);
			if (!existingMsgs) {
				const initialMsg = {
					id: Date.now(),
					chat_id: targetChatId,
					message: "Hello! What is one small thing that made you smile today?",
					sender_id: profile?.id || targetUserId || "usr-disc-008",
					type: "text" as const,
					sender: {
						id: profile?.id || targetUserId || "usr-disc-008",
						first_name: displayName,
					},
					created_at: new Date().toISOString(),
					updated_at: new Date().toISOString(),
				};
				localStorage.setItem(msgKey, JSON.stringify([initialMsg]));
			}
		}

		navigate(`/chat/${targetChatId}`);
	};

	const handleChatClick = () => {
		const activeSlots = getActiveChats().filter((c) => c.status === "active");

		if (activeSlots.length >= 2) {
			const sorted = [...activeSlots].sort(
				(a, b) =>
					new Date(a.created_at || 0).getTime() -
					new Date(b.created_at || 0).getTime(),
			);
			setOldestActiveChat(sorted[0]);
			setShowMakeRoomModal(true);
		} else {
			activateChat(false);
		}
	};

	const handleContinueWithMakeRoom = () => {
		setShowMakeRoomModal(false);
		activateChat(true);
	};

	return (
		<div className="w-full min-h-[calc(100svh-var(--header-height))] bg-background flex flex-col pb-24 overflow-y-auto">
			<div className="w-full max-w-md mx-auto px-4 sm:px-6 pt-5 pb-8 flex flex-col">
				{isRequestMode ? (
					<div className="flex flex-col items-center justify-center text-center mb-5">
						<p className="text-sm font-normal text-foreground">
							A little curiosity.
						</p>
					</div>
				) : isConnectedView ? (
					<div className="flex items-center justify-center text-center mb-5">
						<button
							type="button"
							onClick={handleBackToChat}
							className="text-sm font-semibold text-foreground underline underline-offset-4 hover:opacity-80 transition cursor-pointer"
						>
							Back to Chat
						</button>
					</div>
				) : (
					<div className="flex flex-col items-center justify-center text-center mb-5">
						<h1 className="text-2xl font-bold tracking-tight text-foreground">
							Your public profile
						</h1>
						<p className="text-sm text-foreground-100 mt-1 font-normal">
							What a connected person could see.
						</p>
					</div>
				)}

				<div className="w-full aspect-[4/3] rounded-2xl overflow-hidden bg-background-100 shadow-xs border border-border/60">
					<img
						src={displayPhoto}
						alt={displayName}
						className="w-full h-full object-cover object-center select-none"
					/>
				</div>

				<div className="flex flex-col items-center text-center mt-4">
					<h2 className="text-xl sm:text-2xl font-bold text-foreground tracking-tight">
						{displayName}
					</h2>
					<p className="text-sm sm:text-base text-foreground-100 mt-0.5 font-normal">
						{displayOccupation}
					</p>

					{isRequestMode ? (
						<div className="w-full flex flex-col items-center mt-6">
							<button
								type="button"
								onClick={handleChatClick}
								className="w-full bg-primary text-foreground font-semibold py-3 px-4 rounded-xl hover:opacity-90 active:scale-[0.99] transition text-sm sm:text-base shadow-xs"
							>
								Chat
							</button>

							<button
								type="button"
								onClick={() => navigate("/notifications")}
								className="text-sm font-semibold text-foreground underline underline-offset-4 hover:opacity-80 transition cursor-pointer mt-3"
							>
								Close
							</button>
						</div>
					) : !isConnectedView ? (
						<button
							type="button"
							onClick={() => navigate("/profile")}
							className="text-sm font-semibold text-foreground underline underline-offset-4 hover:opacity-80 transition mt-2 cursor-pointer"
						>
							Back to My Profile
						</button>
					) : null}
				</div>

				<div className="mt-8 flex flex-col">
					<h3 className="text-base font-bold text-foreground mb-4">Views</h3>

					{views.length === 0 ? (
						<p className="text-sm text-foreground-100 italic py-2">
							No views shared yet.
						</p>
					) : (
						<div className="flex flex-col divide-y divide-border">
							{views.map((view) => (
								<article
									key={view.id}
									className="py-4 first:pt-0 last:pb-0 flex flex-col"
								>
									<span className="text-xs font-semibold text-foreground-100 uppercase tracking-wider">
										{view.type.toUpperCase()} · {view.channelName.toUpperCase()}
									</span>
									<h4 className="text-lg sm:text-xl font-bold text-foreground mt-1.5 leading-snug">
										{view.title}
									</h4>
									{view.caption && (
										<p className="text-sm sm:text-base text-foreground-100 mt-1.5 leading-relaxed font-normal">
											{view.caption}
										</p>
									)}
								</article>
							))}
						</div>
					)}
				</div>
			</div>

			<Modal
				openModal={showMakeRoomModal}
				setOpenModal={() => setShowMakeRoomModal(false)}
			>
				<div className="p-6 sm:p-7 flex flex-col relative max-w-sm mx-auto bg-background rounded-2xl">
					<div className="flex items-center justify-between w-full mb-4">
						<h2 className="text-lg sm:text-xl font-bold text-foreground">
							Make room for {displayName}?
						</h2>
						<button
							type="button"
							onClick={() => setShowMakeRoomModal(false)}
							className="text-foreground-100 hover:text-foreground transition p-1"
							aria-label="Close modal"
						>
							<CustomIcon icon={Close} className="size-4" />
						</button>
					</div>

					<div className="flex flex-col gap-3 text-sm text-foreground-100 font-normal leading-relaxed">
						<p>You already have two active conversations.</p>
						<p>
							Continue and your oldest conversation with{" "}
							{oldestActiveChat?.other_user?.first_name ||
								oldestActiveChat?.other_user?.name ||
								"Daniel"}{" "}
							will close.
						</p>
					</div>

					<button
						type="button"
						onClick={handleContinueWithMakeRoom}
						className="w-full mt-6 bg-primary text-foreground font-semibold py-3 px-4 rounded-xl hover:opacity-90 active:scale-[0.99] transition text-sm sm:text-base"
					>
						Continue with {displayName}
					</button>

					<button
						type="button"
						onClick={() => {
							setShowMakeRoomModal(false);
							navigate("/chat");
						}}
						className="text-sm font-semibold text-foreground underline underline-offset-4 hover:opacity-80 transition cursor-pointer mt-3 text-center"
					>
						Manage chats first
					</button>
				</div>
			</Modal>
		</div>
	);
}
