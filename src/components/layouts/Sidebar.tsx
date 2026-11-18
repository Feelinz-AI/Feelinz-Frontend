import { sidebarLinks } from "@/constants";
import { animateFn, linksAni } from "@/lib/animate";
import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { SidebarLinksProp } from "@/types";
import { Logo, LogOut } from "@/constants/icons";
import { useAuth } from "@/context/AuthContext";
import { BtnLoader } from "@/components/fallback/FallbackLoader";
import { Modal } from "@/components/ui/components/Modal";
import { useState } from "react";
import { getFullName } from "@/lib";
import InfoModal from "@/app/_components/info-modal";
import useUser from "@/hooks/useUser";
import images from "@/constants/images";
import AvatarWrapper from "@/components/ui/components/AvatarWrapper";
import CustomIcon from "@/components/reuseables/CustomIcon";
import MoreActions from "@/app/_components/more-actions";
import CustomAvatars from "@/components/reuseables/CustomAvatars";
import useRealtimeNotifications from "@/hooks/useRealtimeNotifications";
import { usePrefetchSessionStatus } from "@/server/actions/home/useHome";

function Sidebar() {
	const { handleLogout, isLoadingAuth } = useAuth();
	const { userInfo } = useUser();
	const { hasNewChat } = useRealtimeNotifications();
	const prefetchSessionStatus = usePrefetchSessionStatus();
	const [showLogoutModal, setShowLogoutModal] = useState(false);

	return (
		<>
			<Link
				to="/home"
				onMouseEnter={prefetchSessionStatus}
				onFocus={prefetchSessionStatus}
				className="block w-full pt-3 px-8"
			>
				<Logo className="w-16" />
			</Link>

			<nav className="flex-1 flex-column mx-auto mb-6 w-full gap-10 px-[min(3rem,_10%)] mt-[max(4.4rem,env(safe-area-inset-top))] text-base">
				{sidebarLinks.map((link, idx) => (
					<NavLinks
						key={idx}
						{...link}
						idx={idx}
						hasNewChat={hasNewChat}
						onPrefetchHome={
							link.href === "/home" || link.tag === "home"
								? prefetchSessionStatus
								: undefined
						}
					/>
				))}
			</nav>

			{userInfo && (
				<div className="mt-auto mb-4 mx-4">
					<div className="row-flex-start gap-4 transition-all">
						<Link to={`/profile/`}>
							{userInfo?.avatar ? (
								<AvatarWrapper
									src={userInfo?.avatar || images.default_avatar}
									containerClassName="size-9"
								/>
							) : (
								<CustomAvatars
									seed={getFullName(userInfo)}
									variant="initials"
									className="size-9"
								/>
							)}
						</Link>

						<div className="row-flex-btwn flex-1">
							<div className="hidden md:block">
								<h3 className="font-semibold text-base truncate">
									{getFullName(userInfo)}
								</h3>
								{userInfo?.first_name && (
									<p className="text-foreground-100 font-medium text-sm truncate">
										{/* {userInfo?.current_plan?.name || "Free Plan"} */}
										{/* @{userInfo?.first_name} */}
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
	hasNewChat?: boolean;
	onPrefetchHome?: () => void;
};

function NavLinks({
	href,
	label,
	icon: Icon,
	idx,
	tag,
	hasNewChat = false,
	onPrefetchHome,
}: NavLinkProps) {
	const { pathname } = useLocation();
	const isActive =
		pathname === href ||
		(pathname.includes(tag!) && pathname.startsWith(`${href}/`));
	const isSelectDropdown = tag === "more";
	const isNewChat = tag === "chat" && hasNewChat;

	return isSelectDropdown ? (
		<MoreActions isActive={isActive} />
	) : (
		<Link
			to={href!}
			title={tag}
			onMouseEnter={onPrefetchHome}
			onFocus={onPrefetchHome}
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

			<p className="mt-0.5 w-fit">{label}</p>
		</Link>
	);
}
