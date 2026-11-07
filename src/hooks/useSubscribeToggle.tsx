import { toggleSubscribeToChannel } from "@/redux/features/postSlice";
import { useSubscribeToChannel } from "@/server/actions/explore/useExplore";
import { useAppDispatch } from "@/types";

interface Props {
	isSubscribed: boolean;
	setIsSubscribed: React.Dispatch<React.SetStateAction<boolean>>;
	channelId: string | number;
	postId?: string;
}

function useSubscribeToggle({
	isSubscribed,
	setIsSubscribed,
	channelId,
	postId,
}: Props) {
	const { mutateAsync: toggleChannelSubscription, isPending } =
		useSubscribeToChannel();
	const dispatch = useAppDispatch();

	const handleSubscribeToggle = async (
		callback?: (() => void) | React.MouseEvent,
	) => {
		const previousState = isSubscribed;
		const newState = !previousState;

		setIsSubscribed(newState);

		try {
			dispatch(
				toggleSubscribeToChannel({
					channel_id: channelId,
					post_id: postId,
				}),
			);
			await toggleChannelSubscription({
				channel_id: String(channelId),
			});

			if (typeof callback === "function") {
				callback();
			}
		} catch (error: any) {
			console.error("Error updating channel subscription:", error);
			dispatch(
				toggleSubscribeToChannel({
					channel_id: channelId,
					post_id: postId,
				}),
			);
			setIsSubscribed(previousState);
		}
	};

	return { handleSubscribeToggle, isPending };
}

export default useSubscribeToggle;
