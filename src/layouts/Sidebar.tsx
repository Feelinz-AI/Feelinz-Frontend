import { sidebarLinks } from "@/constants";
import { animateFn, linksAni } from "@/lib/animate";
import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { SidebarLinksProp } from "@/types";
import { LogOut } from "@/constants/icons";
import { replaceSpaceWithUnderscore } from "@/lib";
import { useAuth } from "@/context/AuthContext";
import { BtnLoader } from "@/components/fallback/FallbackLoader";
import images from "@/constants/images";
import AvatarWrapper from "@/components/ui/components/AvatarWrapper";
import CustomIcon from "@/components/reuseables/CustomIcon";
import MoreActions from "@/app/_components/more-actions";
import CustomAvatars from "@/components/reuseables/CustomAvatars";

function Sidebar() {
	const { handleLogout, isLoadingAuth, user } = useAuth();
	return (
		<>
			<nav className="flex-column mx-auto justify-center gap-10 px-[max(4rem,_15%)] mt-[max(4.4rem,env(safe-area-inset-top))] mb-6 text-base">
				{sidebarLinks.map((link, idx) => (
					<NavLinks key={idx} {...link} idx={idx} />
				))}
			</nav>

			{user && (
				<div className="absolute inset-x-0 bottom-6 mx-4">
					<div className="row-flex-start gap-4 transition-all">
						<Link
							to={`/profile/${replaceSpaceWithUnderscore(
								user.full_name || ""
							)}`}
						>
							{user?.cover_pic ? (
								<AvatarWrapper
									src={user?.cover_pic || images.default_avatar}
									containerClassName="size-9"
								/>
							) : (
								<CustomAvatars
									seed={user?.full_name || ""}
									variant="initials"
									className="size-9"
								/>
							)}
						</Link>

						<div className="row-flex-btwn flex-1">
							<div className="hidden md:block">
								<h3 className="font-semibold text-base truncate">
									{user?.first_name || "Unknown"}
								</h3>
								{user?.first_name && (
									<p className="text-foreground-100 text-xs italic truncate">
										@{user?.first_name}
									</p>
								)}
							</div>

							{isLoadingAuth ? (
								<BtnLoader isLoading />
							) : (
								<CustomIcon
									title="Logout"
									icon={LogOut}
									className=""
									action={() => handleLogout()}
								/>
							)}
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
	const isNewChat = tag === "chat" && false;

	return isSelectDropdown ? (
		<MoreActions isActive={isActive} />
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
