import { morePopoverList, sidebarLinks } from "@/constants";
import { animateFn, linksAni } from "@/lib/animate";
import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { SidebarLinksProp } from "@/types/index.d";
import { PopoverComponent } from "@/components/ui/components/PopoverComponent";
import { useState } from "react";
import { LogOut } from "@/constants/icons";
import { replaceSpaceWithUnderscore } from "@/lib";
import AvatarWrapper from "@/components/ui/components/AvatarWrapper";
import CustomIcon from "@/components/reuseables/CustomIcon";
import useHandleClickOutside from "@/hooks/useHandleClickOutside";

const authUser: any = {
	username: "John Omoseni",
	fullName: "John Omoseni",
};

function Sidebar() {
	return (
		<>
			<nav className="flex-column mx-auto justify-center gap-10 px-16 mt-[max(5rem,env(safe-area-inset-top))] mb-6 text-base">
				{sidebarLinks.map((link, idx) => (
					<NavLinks key={idx} {...link} idx={idx} />
				))}
			</nav>

			{authUser && (
				<div className="absolute inset-x-0 bottom-[4.5rem] mx-4">
					<div className="row-flex-start gap-4 transition-all">
						<Link
							to={`/profile/${replaceSpaceWithUnderscore(authUser.username)}`}
						>
							<AvatarWrapper containerClassName="size-9" />
						</Link>

						<div className="row-flex-btwn flex-1">
							<div className="hidden md:block">
								<h3 className="font-semibold text-base truncate">
									{authUser?.fullName}
								</h3>
								{authUser?.username && (
									<p className="text-foreground-100 text-xs italic truncate">
										@{authUser?.username}
									</p>
								)}
							</div>

							<CustomIcon title="Logout" icon={LogOut} />
						</div>
					</div>
				</div>
			)}
		</>
	);
}

export default Sidebar;

type NavLinkProps = SidebarLinksProp & {
	idx?: number;
};

function NavLinks({ href, label, icon: Icon, idx, tag }: NavLinkProps) {
	const { pathname } = useLocation();
	const isActive =
		pathname === href ||
		(pathname.includes(tag!) && pathname.startsWith(`${href}/`));
	const isSelectDropdown = tag === "more";
	const [openPopover, setOpenPopover] = useState(false);
	const { contentRef, triggerRef } = useHandleClickOutside({
		open: openPopover,
		setOpen: setOpenPopover,
	});

	const isNewChat = tag === "chat";

	return isSelectDropdown ? (
		<PopoverComponent
			ref={triggerRef}
			contentRef={contentRef}
			trigger={
				<div
					id={"more-dropdown"}
					title={tag}
					{...animateFn(linksAni, idx)}
					className={cn(
						"row-flex-start group gap-3 transition-all group text-grey cursor-pointer",
						openPopover && "text-foreground"
					)}
					onClick={() => setOpenPopover(!openPopover)}
				>
					<Icon
						className={cn(
							"size-6",
							openPopover ? "stroke-variant" : "stroke-grey"
						)}
					/>

					<p className="">{label}</p>
				</div>
			}
			list={morePopoverList}
			containerStyles="side-bar"
			renderItem={({ label, icon: Icon }) => (
				<li className="popover-item row-flex-start gap-3.5">
					{Icon && (
						<Icon
							className={cn(
								"size-5 stroke-grey",
								isActive && "text-foreground stroke-variant"
							)}
						/>
					)}

					<p className="">{label}</p>
				</li>
			)}
		/>
	) : (
		<Link
			to={href!}
			title={tag}
			{...animateFn(linksAni, idx)}
			className={cn(
				"row-flex-start gap-3 transition-all group text-grey",
				isActive && "text-foreground"
			)}
		>
			{Icon && (
				<div className="relative">
					<Icon
						className={cn(
							"size-6 stroke-grey",
							isActive && "text-foreground stroke-variant"
						)}
					/>

					{isNewChat && (
						<div className="absolute top-0 right-0 size-2 rounded-full clip-circle bg-accent" />
					)}
				</div>
			)}

			<p className="mt-0.5">{label}</p>
		</Link>
	);
}
