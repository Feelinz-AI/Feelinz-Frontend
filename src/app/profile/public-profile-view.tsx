import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import images from "@/constants/images";
import {
	defaultMockViews,
	getHiddenReactionIds,
	PublicViewItem,
} from "@/constants/data";
import { useGetUserReactions } from "@/server/actions/profile/useProfile";

interface PublicProfileViewProps {
	profile: Partial<UserType> | null;
	isConnectedView: boolean;
	chatId?: string;
	targetUserId?: string | null;
}

export default function PublicProfileView({
	profile,
	isConnectedView,
	chatId,
	targetUserId,
}: PublicProfileViewProps) {
	const navigate = useNavigate();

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
				channelName: item.article?.channel?.name || "General",
				title: item.article?.title || "",
				caption:
					item.article?.caption ||
					(item.article?.content
						? item.article.content.slice(0, 110) + "..."
						: ""),
			}));
		} else {
			rawViews = defaultMockViews;
		}

		return rawViews.filter((view) => !hiddenIds.includes(view.id));
	}, [userReactionsData, hiddenIds]);

	const displayName =
		profile?.first_name || (profile as { name?: string })?.name || "User";

	const displayOccupation = profile?.occupation || "Member";

	const displayPhoto =
		profile?.avatar || profile?.selfie || images.fallback_profile;

	const handleBackToChat = () => {
		if (chatId) {
			navigate(`/chat/${chatId}`);
		} else {
			navigate("/chat");
		}
	};

	return (
		<div className="w-full min-h-[calc(100svh-var(--header-height))] bg-background flex flex-col pb-24 overflow-y-auto">
			<div className="w-full max-w-md mx-auto px-4 sm:px-6 pt-5 pb-8 flex flex-col">
				{isConnectedView ? (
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

					{!isConnectedView && (
						<button
							type="button"
							onClick={() => navigate("/profile")}
							className="text-sm font-semibold text-foreground underline underline-offset-4 hover:opacity-80 transition mt-2 cursor-pointer"
						>
							Back to My Profile
						</button>
					)}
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
		</div>
	);
}
