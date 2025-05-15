import BackArrow from "@/components/reuseables/BackArrow";
import CustomIcon from "@/components/reuseables/CustomIcon";
import { FeaturedIcon } from "@/constants/icons";

const item = {
	id: 1,
	icon: "",
	description:
		"Hey, your chat session with Agnes has just expired and has been automatically deleted. \n No action required ",
	time: "1hr ago",
	date: new Date(),
};

function Notifications() {
	return (
		<section className="flex-column gap-8 md:gap-12 page-container">
			<div className="hidden md:grid grid-cols-[max-content,_1fr] gap-5 items-center">
				<BackArrow />

				<h2 className="text-center md:text-2xl max-sm:ml-[-1.5rem]">
					Notifications
				</h2>
			</div>

			{/* Question */}
			<div className="grid place-items-center">
				<ul className="flex-column gap-4 sm:px-3">
					<>
						{Array.from({ length: 3 }).map((_, idx) => {
							return (
								<li
									key={idx}
									className="pr-1 px-1.5 pb-2.5 drop-shadow-[0_1px_4px_rgb(0_0_0_/_0.08)] border-b border-border last:border-none grid grid-cols-[max-content,_1fr] gap-3"
								>
									<CustomIcon
										icon={FeaturedIcon}
										className=""
										iconBgVariant={"show-bg"}
										iconSize={"sm"}
										containerClassName="size-6 mt-1"
									/>
									<div className="flex-column">
										<p className="md:text-base font-light break-all">
											{item.description}
										</p>

										<p className="text-xs mt-1 text-foreground-100 row-flex-start gap-1">
											<span className="size-2 bg-grey-100 rounded-full clip-circle" />
											<span className="tracking-tighter">{item.time}</span>
										</p>
									</div>
								</li>
							);
						})}
					</>
				</ul>
			</div>
		</section>
	);
}

export default Notifications;
