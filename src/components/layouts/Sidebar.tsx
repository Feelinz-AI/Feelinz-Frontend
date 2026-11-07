import { sidebarLinks } from "@/constants";
import { animateFn, linksAni } from "@/lib/animate";
import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { SidebarLinksProp } from "@/types";
import { Logo, LogOut } from "@/constants/icons";
import { useAuth } from "@/context/AuthContext";
import { BtnLoader } from "@/components/fallback/FallbackLoader";
import images from "@/constants/images";
import AvatarWrapper from "@/components/ui/components/AvatarWrapper";
import CustomIcon from "@/components/reuseables/CustomIcon";
import MoreActions from "@/app/_components/more-actions";
import CustomAvatars from "@/components/reuseables/CustomAvatars";
import { Modal } from "@/components/ui/components/Modal";
import { useState } from "react";
import InfoModal from "@/app/_components/info-modal";
import { getFullName } from "@/lib";

function Sidebar() {
	const { handleLogout, isLoadingAuth, user } = useAuth();
	const [showLogoutModal, setShowLogoutModal] = useState(false);
	return (
		<>
			<Link to="/home" className="block w-full pt-3 px-8">
				<Logo className="w-16" />
			</Link>

			<nav className="flex-1 flex-column mx-auto mb-6 w-full gap-10 px-[min(3rem,_10%)] mt-[max(4.4rem,env(safe-area-inset-top))] text-base">
				{sidebarLinks.map((link, idx) => (
					<NavLinks key={idx} {...link} idx={idx} />
				))}
			</nav>

			{user && (
				<div className="mt-auto mb-4 mx-4">
					<div className="row-flex-start gap-4 transition-all">
						<Link to={`/profile/`}>
							{user?.cover_pic ? (
								<AvatarWrapper
									src={user?.avatar || images.default_avatar}
									containerClassName="size-9"
								/>
							) : (
								<CustomAvatars
									seed={getFullName(user)}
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
									<p className="text-foreground-100 font-medium text-sm truncate">
										{user?.current_plan?.name || "Free Plan"}
										{/* @{user?.first_name} */}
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
									action={() => setShowLogoutModal(true)}
								/>
							)}
						</div>
					</div>
				</div>
			)}

			<Modal openModal={showLogoutModal}>
				<InfoModal
					description={"Are you sure you want to logout?"}
					action={handleLogout}
					actionText={"Log Out"}
					closeModal={() => setShowLogoutModal(false)}
					isLoading={isLoadingAuth}
				/>
			</Modal>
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
	const isNewChat = tag === "chat" && true;

	return isSelectDropdown ? (
		<MoreActions isActive={isActive} />
	) : (
		<Link
			to={href!}
			title={tag}
			{...animateFn(linksAni, idx)}
			className={cn(
				"row-flex-start gap-3 transition-all group text-grey",
				isActive && "text-foreground",
			)}
		>
			{Icon && (
				<div className="relative">
					<Icon
						className={cn(
							"size-6 stroke-grey",
							isActive && "text-foreground stroke-variant",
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
