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
import { cn } from "@/lib/utils";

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
	const { mutateAsync: toggleReactToArticle, isPending: isChangingReaction } =
		useReactToArticle();
	const [openModal, setOpenModal] = useState<
		"toggle-visibility" | "change-reaction" | false
	>(false);

	const isAnyLoading = isPending || isChangingReaction;

	const popoverList = useMemo(
		() => [
			{ label: "Change reaction", showLoader: false },
			{
				label: isHidden ? "Show in public" : "Hide from public",
				showLoader: false,
			},
		],
		[isHidden],
	);

	const onClickHandlers: Record<number, () => void | Promise<void>> = {
		0: () => setOpenModal("change-reaction"),
		1: () => setOpenModal("toggle-visibility"),
	};

	const handleChangeReaction = async () => {
		const reaction_type = reaction.type === "like" ? "dislike" : "like";
		try {
			await toggleReactToArticle({
				article_id: reaction.article_id,
				reaction_type,
			});
		} catch {
			// Handled by hook
		}
		setOpenModal(false);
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
				renderItem={(item, index) => {
					const isDisabled = Boolean(loadingStates[index] || isAnyLoading);
					return (
						<li
							className={cn(
								"popover-item row-flex-btwn gap-3 cursor-pointer",
								isDisabled && "pointer-events-none opacity-50 cursor-not-allowed",
							)}
							aria-disabled={isDisabled}
							onClick={() => {
								if (isDisabled) return;
								handleItemClick(index, item?.showLoader);
							}}
						>
							<span className="flex-1">{item?.label}</span>
							{(loadingStates[index] || (index === 0 && isChangingReaction) || (index === 1 && isPending)) && (
								<BtnLoader />
							)}
						</li>
					);
				}}
			/>

			{openModal === "change-reaction" && (
				<Modal openModal={openModal === "change-reaction"}>
					<InfoModal
						title="Change Reaction"
						description={`Are you sure you want to change your reaction to ${reaction.type === "like" ? "Dislike" : "Like"}?`}
						action={handleChangeReaction}
						actionText="Change"
						isLoading={isChangingReaction}
						closeModal={() => setOpenModal(false)}
					/>
				</Modal>
			)}

			{openModal === "toggle-visibility" && (
				<Modal openModal={openModal === "toggle-visibility"}>
					<InfoModal
						description={
							isHidden
								? "Are you sure you want to show this reaction on your public profile?"
								: "Are you sure you want to hide this reaction from public views?"
						}
						action={handleToggleVisibility}
						actionText={isHidden ? "Show" : "Hide"}
						isLoading={isPending}
						closeModal={() => setOpenModal(false)}
					/>
				</Modal>
			)}
		</>
	);
};

export default ReactionActions;
