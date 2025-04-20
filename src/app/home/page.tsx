import { Modal } from "@/components/ui/components/Modal";
import { FeaturedIcon, Star } from "@/constants/icons";
import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import images from "@/constants/images";
import CustomSubmit from "@/components/reuseables/CustomSubmit";
import CustomButton from "@/components/reuseables/CustomButton";
import CustomIcon from "@/components/reuseables/CustomIcon";
import DropdownActions from "../_components/dropdown-actions";
import useTimer from "@/hooks/useTimer";
import {
	useCheckSessionStatus,
	useCreateNewSession,
	useGetMatchingFive,
} from "@/server/actions/home/useHome";
import useEmptyState from "@/hooks/useEmptyState";
import { setCurrentHomeScreen } from "@/redux/features/appSlice";
import { useAppDispatch, useAppSelector } from "@/types";
import { PickLoader } from "@/components/fallback/SkeletonLoader";

function Home() {
	const hasTopMatches = false;
	const { formatTime } = useTimer();
	// @ts-ignore
	const { mutateAsync, isPending } = useCheckSessionStatus();

	const { currentHomeScreen } = useAppSelector((state) => state.appState);
	const dispatch = useAppDispatch();

	return (
		<>
			{currentHomeScreen === "new" && (
				<>
					<div className="p-3">
						<DropdownActions />
					</div>
					<div className="page-container h-[73vh] md:h-[80vh] !py-6">
						<div className="w-full grid h-full place-items-center">
							<div className="flex-column items-center gap-6 max-sm:px-1.5">
								<p>New Session opens in</p>

								<h1 className="my-6 text-center">{formatTime()}</h1>

								<Link to={"/explore"} className="mt-4">
									<CustomButton
										title="In the meantime, get prepared here"
										className="max-w-[50ch] text-center"
									/>
								</Link>
							</div>
						</div>
					</div>
				</>
			)}

			{currentHomeScreen === "ready" && (
				<>
					<div className="p-3">
						<DropdownActions />
					</div>
					<div className="page-container h-[73vh] md:h-[80vh] !py-6">
						<div className="size-full grid place-items-center">
							<div className="flex-column items-center gap-6 max-sm:px-1.5">
								<h3 className="text-center font-semibold max-w-[30ch]">
									It's go time !
								</h3>

								<h1
									className={cn(
										"my-6 text-center",
										hasTopMatches && "text-grey"
									)}
								>
									00 h : 00 m : 00 s
								</h1>

								<p className="leading-5 max-w-[50ch] text-center px-1">
									Based on your partner preferences, our algorithm has carefully
									selected 5 amazing guys for you to bump into today... make
									mama proud
								</p>

								<CustomButton
									title="Let's go"
									onClick={() => dispatch(setCurrentHomeScreen("picks"))}
									className="mt-4"
								/>
							</div>
						</div>
					</div>
				</>
			)}

			{currentHomeScreen === "picks" && <Picks />}
		</>
	);
}

export default Home;

const card = {
	about: "Back-end Engineer in Lagos",
	username: "",
	images: [images.profile_pic_1, images.media_1, images.media_2],
};

const Picks = () => {
	// @ts-ignore
	const { data, isLoading, isError, error, refetch } = useGetMatchingFive();
	// @ts-ignore
	const { mutateAsync } = useCreateNewSession();

	const [activeImage, setActiveImage] = useState({
		activeItem: 0,
		activeImageIndex: 0,
	});
	const [openProfileModal, setOpenProfileModal] = useState<{
		open: boolean;
		profile: any;
	}>({
		open: false,
		profile: null,
	});

	useEffect(() => {
		if (Array.isArray(card?.images) && card?.images?.length >= 3) {
			setActiveImage({ activeItem: 0, activeImageIndex: 1 });
		}
	}, [card?.images]);

	// @ts-ignore
	const { emptyState } = useEmptyState({
		data,
		isError,
		error,
	});

	return (
		<div className="page-container h-full !py-6">
			{isLoading ? (
				<div className="flex-column gap-4 w-full pt-4 pb-6">
					<div className="skeleton w-[80px] mx-auto h-6 rounded-sm mb-4" />

					{Array.from({ length: 3 }).map((_, idx) => (
						<PickLoader key={idx} />
					))}
				</div>
			) : (
				<>
					<div className="w-full flex-column gap-8 md:gap-12 pb-6">
						<h1 className="text-center">49 s</h1>

						{/* TOP-5 PICKS */}
						<ul className="flex-column gap-6">
							{Array.from({ length: 3 }).map((pick, index) => (
								<li
									key={index}
									className="rounded-xl border bg-card shadow-card"
								>
									<div className="grid grid-cols-[1fr,_max-content] items-center gap-4 py-2.5 px-3 md:px-3.5 border-b border-input">
										<h3 className="max-sm:text-[0.9rem] max-sm:leading-[18px]">
											{card.about}
										</h3>
										<div
											className="badge md:text-[0.9rem] !font-medium"
											onClick={() =>
												setOpenProfileModal({
													open: true,
													profile: pick,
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
										<CustomIcon
											icon={FeaturedIcon}
											className=""
											iconSize={"md"}
										/>
										<CustomIcon icon={Star} className="" iconSize={"md"} />

										{/* <div className="row-flex gap-1.5 xl:gap-2">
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
											</div> */}
									</div>
								</li>
							))}
						</ul>
					</div>
					<>
						{openProfileModal && (
							<Modal
								openModal={openProfileModal.open}
								setOpenModal={() =>
									setOpenProfileModal({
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
											Please note that you can only Learn more about one person
											per session. <br /> Are you sure you want to proceed to
											learn more about
										</p>
									</div>

									<CustomSubmit
										handleSubmit={() => null}
										handleClose={() =>
											setOpenProfileModal({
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
			)}
		</div>
	);
};
