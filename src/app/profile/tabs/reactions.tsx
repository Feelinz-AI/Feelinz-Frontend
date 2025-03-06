import CustomIcon from "@/components/reuseables/CustomIcon";
import AvatarWrapper from "@/components/ui/components/AvatarWrapper";
import images from "@/constants/images";
import { DotsVertical, LikedIcon } from "@/constants/icons";
import { truncateText } from "@/lib";
import { Link } from "react-router-dom";
import { PopoverComponent } from "@/components/ui/components/PopoverComponent";

const card = {
	title: "All The Single Ladies",
	body: "4 Things to never do as a single lady in your late 20 : When i hear alot of ladies talk about how men treat them badly because of some little things",
	image: images.post_1,
	avatar: "",
	created_at: "30 Aug 2024",
};
const popoverList = ["Change reaction", "Make Invisible", "Bookmark"];

function Reactions() {
	return (
		<ul className="flex-column gap-5">
			{Array.from({ length: 3 }).map((_, index) => (
				<li
					key={index}
					className="flex-column gap-2.5 pb-3 border-b border-border rounded-sm last:border-none"
				>
					<p className="inline-flex items-center gap-1.5 px-1 mb-1">
						<CustomIcon icon={LikedIcon} className="size-5" />

						<span className="text-xs text-foreground-100 font-medium">
							{"Blessing liked this post"}
						</span>
					</p>

					<span className="grid grid-cols-[max-content_2fr_max-content] items-center gap-3 mb-1">
						<AvatarWrapper />

						<h3 className="">{card.title}</h3>

						<PopoverComponent
							trigger={<CustomIcon icon={DotsVertical} />}
							list={popoverList}
							renderItem={(item) => <li className="popover-item">{item}</li>}
						/>
					</span>

					<p className="inline-block pr-1 my-1">
						{card.body ? truncateText(card.body) : ""}
					</p>

					<Link to={"3"} className="link mr-2 ml-auto text-end text-sm">
						Read More
					</Link>
				</li>
			))}
		</ul>
	);
}

export default Reactions;
