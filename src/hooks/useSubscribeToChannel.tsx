import InfoModal from "@/app/_components/info-modal";
import { Modal } from "@/components/ui/components/Modal";
import {
	toggleBookmarkPost,
	toggleSubscribeToChannel,
} from "@/redux/features/postSlice";
import { useSubscribeToChannel } from "@/server/actions/explore/useExplore";
import { useAppDispatch } from "@/types";
import { useState } from "react";

interface Props {
	isSubscribedToChannel: boolean | null;
	article: Omit<ArticleType, "created_at" | "updated_at" | "channel_id">;
	setIsSubscribedToChannel: React.Dispatch<
		React.SetStateAction<boolean | null>
	>;
}
function useChannelSubscription({
	isSubscribedToChannel,
	article,
	setIsSubscribedToChannel,
}: Props) {
	const [openModal, setOpenModal] = useState(false);
	const { mutateAsync: toggleChannelSubscription } = useSubscribeToChannel();
	const dispatch = useAppDispatch();

	const handleSubscribe = async (
		action: "subscribe" | "unsubscribe",
		callback?: () => void
	) => {
		setIsSubscribedToChannel(action === "subscribe");

		try {
			dispatch(toggleBookmarkPost(article.id));
			await toggleChannelSubscription({
				channel_id: String(article.channel.id),
				type: action === "subscribe" ? "subscribe" : "unsubscribe",
			});

			callback?.();
		} catch (error: any) {
			dispatch(toggleSubscribeToChannel(article.id));
			setIsSubscribedToChannel(action !== "subscribe");
			// showToast("error", `Failed to ${action}. Please try again.`);
		}
	};

	const handleSubscribeToggle = () => {
		if (isSubscribedToChannel) {
			setOpenModal(true);
		} else {
			handleSubscribe("subscribe");
		}
	};

	const element = openModal && (
		<Modal openModal>
			<InfoModal
				description={`Are you sure you want to unsubscribe from ${
					article.channel.name || "this channel"
				}? You will no longer receive updates on ${
					article.channel.name || "this channel"
				}?`}
				action={() => {
					handleSubscribe("unsubscribe");
					setOpenModal(false);
				}}
				actionText="Yes, Unsubscribe"
				cancelText="No"
				closeModal={() => setOpenModal(false)}
			/>
		</Modal>
	);
	return { handleSubscribeToggle, element };
}

export default useChannelSubscription;
