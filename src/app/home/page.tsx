import CustomButton from "@/components/reuseables/CustomButton";
import CustomIcon from "@/components/reuseables/CustomIcon";
import { Modal } from "@/components/ui/components/Modal";
import {
	DotsVertical,
	FeaturedIcon,
	Filter,
	FriendsIcon,
	Pause,
	Star,
} from "@/constants/icons";
import images from "@/constants/images";
import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { PopoverComponent } from "@/components/ui/components/PopoverComponent";
import CustomSubmit from "../../components/reuseables/CustomSubmit";
import useHandleClickOutside from "@/hooks/useHandleClickOutside";

const card = {
	about: "Back-end Engineer in Lagos",
	username: "",
	images: [images.profile_pic_1, images.media_1, images.media_2],
};

const popoverList = [
	{
		label: "Take a break",
		icon: Pause,
	},
	{
		label: "Preference",
		icon: Filter,
	},
	{
		label: "Friends",
		icon: FriendsIcon,
	},
];

function Home() {
	const [activeImage, setActiveImage] = useState({
		activeItem: 0,
		activeImageIndex: 0,
	});
	const [openModal, setOpenModal] = useState<{
		open: boolean;
		profile: any;
	}>({
		open: false,
		profile: null,
	});
	const [openPopover, setOpenPopover] = useState(false);
	const { contentRef, triggerRef } = useHandleClickOutside({
		open: openPopover,
		setOpen: setOpenPopover,
	});
	const hasTopMatches = false;

	useEffect(() => {
		if (Array.isArray(card?.images) && card?.images?.length >= 3) {
			setActiveImage({ activeItem: 0, activeImageIndex: 1 });
		}
	}, [card?.images]);

	return (
		<>
			<>
				<div className="px-3 py-4 md:pt-6 md:px-5">
					<PopoverComponent
						ref={triggerRef}
						contentRef={contentRef}
						list={popoverList}
						trigger={
							<DotsVertical
								title={"More"}
								className="w-fit h-6 cursor-pointer"
								onClick={() => setOpenPopover(!openPopover)}
							/>
						}
						containerStyles="z-[999]"
						renderItem={({ label, icon: Icon }) => (
							<li className="popover-item row-flex-start gap-3.5">
								{Icon && <Icon className={cn("size-5")} />}
								<p>{label}</p>
							</li>
						)}
					/>
				</div>

				<div className="w-full h-[67vh] md:h-[70vh] grid place-items-center">
					<div className="flex-column items-center gap-6 max-sm:px-1.5">
						<p>New Session opens in</p>

						<h1 className="my-6 text-center">10 h : 21 m : 45 s</h1>

						<p className="max-w-[50ch] text-center">
							In the meantime, get prepared here
						</p>

						<Link to={"/explore"} className="mt-4">
							<CustomButton title="Explore" />
						</Link>
					</div>
				</div>

				<div className="size-full grid place-items-center">
					<div className="flex-column items-center gap-6 max-sm:px-1.5">
						<p>Your Top Matches Are Here!</p>

						<h3 className="text-center font-semibold max-w-[30ch]">
							Today’s Fabulous Five are ready for your view
						</h3>

						<h1
							className={cn("my-6 text-center", hasTopMatches && "text-grey")}
						>
							00 h : 00 m : 00 s
						</h1>

						<p className="leading-5 max-w-[50ch] text-center px-1">
							We've selected 5 profiles just for you. Choose one to learn more
							and make a connection!
						</p>

						<Link to={"/"} className="mt-4">
							<CustomButton title="Connect Now" />
						</Link>
					</div>
				</div>
			</>

			<div className="w-full flex-column gap-12 page-container">
				<h1 className="text-center">49 s</h1>

				<ul className="flex-column gap-6">
					{Array.from({ length: 3 }).map((_, index) => (
						<li key={index} className="rounded-xl border bg-card shadow-card">
							<div className="grid grid-cols-[1fr,_max-content] items-center gap-4 py-2.5 px-3 md:px-3.5 border-b border-input">
								<h3 className="max-sm:text-[0.9rem] max-sm:leading-[18px]">
									{card.about}
								</h3>
								<div
									className="badge md:text-[0.9rem] !font-medium"
									onClick={() =>
										setOpenModal({
											open: true,
											profile: _,
										})
									}
								>
									Know More
								</div>
							</div>

							<img
								src={card.images[activeImage?.activeImageIndex || 0]}
								alt={`Image ${index + 1}`}
								className="w-full h-[340px] md:h-[450px] object-center object-cover rounded-none overflow-hidden user-select-none"
							/>

							<div className="row-flex-btwn gap-4 py-2.5 px-3">
								<CustomIcon icon={FeaturedIcon} className="" iconSize={"md"} />
								<CustomIcon icon={Star} className="" iconSize={"sm"} />

								<div className="row-flex gap-1.5 xl:gap-2">
									{card.images.map((_, idx) => {
										const isActive =
											(activeImage?.activeItem === index &&
												activeImage?.activeImageIndex === idx) ||
											(idx === 1 && activeImage?.activeItem !== index);

										return (
											<div
												key={idx}
												onClick={() =>
													setActiveImage((prev) => ({
														...prev,
														activeItem: index,
														activeImageIndex: idx,
													}))
												}
												className={cn(
													"size-3 xl:size-4 rounded-full",
													isActive
														? "bg-secondary"
														: "border border-border-100 bg-transparent"
												)}
											/>
										);
									})}
								</div>
							</div>
						</li>
					))}
				</ul>
			</div>

			<>
				{openModal && (
					<Modal
						openModal={openModal.open}
						setOpenModal={() =>
							setOpenModal({
								open: false,
								profile: null,
							})
						}
						modalStyles=""
					>
						<div className="mt-3 mb-1 min-[500px]:px-3">
							<div className="flex-column items-center gap-5">
								<CustomIcon icon={FeaturedIcon} className="h-fit w-16" />

								<p className="max-w-[38ch] text-base text-center text-foreground-100 leading-6">
									Please note that you can only Learn more about one person per
									session. <br /> Are you sure you want to proceed to learn more
									about
								</p>
							</div>

							<CustomSubmit
								handleSubmit={() => null}
								handleClose={() =>
									setOpenModal({
										open: false,
										profile: null,
									})
								}
							/>
						</div>
					</Modal>
				)}
			</>
		</>
	);
}

export default Home;
