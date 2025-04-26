import usePopoverActions from "@/hooks/usePopoverActions";
import InfoModal from "@/app/_components/info-modal";
import { useMakeReactionInvisible } from "@/server/actions/profile/useProfile";
import { PopoverComponent } from "@/components/ui/components/PopoverComponent";
import { DotsVertical } from "@/constants/icons";
import { Modal } from "@/components/ui/components/Modal";
import { useState } from "react";
import { useReactToArticle } from "@/server/actions/explore/useExplore";
import { BtnLoader } from "@/components/fallback/FallbackLoader";
import CustomIcon from "@/components/reuseables/CustomIcon";

const popoverList = [
	{ label: "Change reaction", showLoader: true },
	{ label: "Make Invisible", showLoader: false },
];

const ReactionActions = ({ reaction }: { reaction: ReactionType }) => {
	const { mutateAsync: makeReactionInvisible, isPending } =
		useMakeReactionInvisible();
	const { mutateAsync: toggleReactToArticle } = useReactToArticle();
	const [openModal, setOpenModal] = useState<"make-invisible" | false>(false);

	const onClickHandlers: { [index: number]: () => any } = {
		0: async () => {
			const reaction_type = reaction.type === "like" ? "dislike" : "like";
			await toggleReactToArticle({
				article_id: reaction.article_id,
				reaction_type,
			});
		},
		1: () => setOpenModal("make-invisible"),
	};
	const handleMakeInvisible = async () => {
		await makeReactionInvisible({ reaction_id: reaction.id });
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
					<Modal openModal={openModal === "make-invisible"}>
						<InfoModal
							description="Are you sure you want to make this reaction invisible?"
							action={() => handleMakeInvisible()}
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
