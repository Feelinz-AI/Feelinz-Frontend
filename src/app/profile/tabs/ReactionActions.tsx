import usePopoverActions from "@/hooks/usePopoverActions";
import InfoModal from "@/app/_components/info-modal";
import CustomIcon from "@/components/reuseables/CustomIcon";
import { useMakeReactionInvisible } from "@/server/actions/profile/useProfile";
import { PopoverComponent } from "@/components/ui/components/PopoverComponent";
import { DotsVertical } from "@/constants/icons";
import { Modal } from "@/components/ui/components/Modal";
import { useMemo, useState } from "react";
import { useReactToArticle } from "@/server/actions/explore/useExplore";
import { BtnLoader } from "@/components/fallback/FallbackLoader";
import { toggleHideReaction } from "@/constants/data";

interface ReactionActionsProps {
	reaction: ReactionType;
	isHidden?: boolean;
	onToggleHide?: () => void;
}

const ReactionActions = ({
	reaction,
	isHidden = false,
	onToggleHide,
}: ReactionActionsProps) => {
	const { mutateAsync: makeReactionInvisible, isPending } =
		useMakeReactionInvisible();
	const { mutateAsync: toggleReactToArticle } = useReactToArticle();
	const [openModal, setOpenModal] = useState<"toggle-visibility" | false>(
		false,
	);

	const popoverList = useMemo(
		() => [
			{ label: "Change reaction", showLoader: true },
			// { label: "Make Invisible", showLoader: false },
			{
				label: isHidden ? "Show in public" : "Hide from public",
				showLoader: false,
			},
		],
		[isHidden],
	);

	const onClickHandlers: Record<number, () => void | Promise<void>> = {
		0: async () => {
			const reaction_type = reaction.type === "like" ? "dislike" : "like";
			await toggleReactToArticle({
				article_id: reaction.article_id,
				reaction_type,
			});
		},
		1: () => setOpenModal("toggle-visibility"),
	};

	const handleToggleVisibility = async () => {
		if (onToggleHide) {
			onToggleHide();
		} else {
			toggleHideReaction(reaction.id);
		}

		try {
			await makeReactionInvisible({ reaction_id: reaction.id });
		} catch {
			// Mock fallback handled by toggleHideReaction
		}
		setOpenModal(false);
	};

	const { handleItemClick, loadingStates } = usePopoverActions({
		list: popoverList,
		onClickHandlers,
	});

	return (
		<>
			<PopoverComponent
				trigger={<CustomIcon icon={DotsVertical} />}
				list={popoverList}
				renderItem={(item, index) => (
					<li
						className="popover-item row-flex-btwn gap-3"
						onClick={() => handleItemClick(index, item?.showLoader)}
					>
						<span className="flex-1">{item?.label}</span>
						<BtnLoader isLoading={loadingStates[index]} />
					</li>
				)}
			/>

			<>
				{openModal && (
					<Modal openModal={openModal === "toggle-visibility"}>
						<InfoModal
							description={
								isHidden
									? "Are you sure you want to show this reaction on your public profile?"
									: "Are you sure you want to hide this reaction from public views?"
							}
							action={handleToggleVisibility}
							isLoading={isPending}
							closeModal={() => setOpenModal(false)}
						/>
					</Modal>
				)}
			</>
		</>
	);
};

export default ReactionActions;
