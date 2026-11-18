import { cn } from "@/lib/utils";
import { useAppDispatch } from "@/types";
import { useLocation, useNavigate } from "react-router-dom";
import { footerTabs } from "@/constants";
import { setSelectedTab } from "@/redux/features/appSlice";
import { useEffect, useRef } from "react";
import useRealtimeNotifications from "@/hooks/useRealtimeNotifications";
import { usePrefetchSessionStatus } from "@/server/actions/home/useHome";

const Footer = ({ isVisible }: { isVisible: boolean }) => {
	const navigate = useNavigate();
	const dispatch = useAppDispatch();
	const { hasNewChat } = useRealtimeNotifications();
	const prefetchSessionStatus = usePrefetchSessionStatus();

	const { pathname } = useLocation();

	const selectedTab = pathname.split("/")[1];

	const footerRef = useRef<HTMLDivElement | null>(null);

	useEffect(() => {
		const updateHeaderHeight = () => {
			if (footerRef.current) {
				document.documentElement.style.setProperty(
					"--footer-height",
					`${footerRef.current.offsetHeight}px`,
				);
			}
		};

		updateHeaderHeight();
		window.addEventListener("resize", updateHeaderHeight);

		return () => window.removeEventListener("resize", updateHeaderHeight);
	}, []);

	return (
		<footer
			ref={footerRef}
			className={cn(
				"bg-background md:hidden w-full z-[300] fixed inset-0 top-auto drop-shadow-[0_1px_4px_rgb(0_0_0_/_0.08)] border-t border-border",
				"transition-transform duration-300",
				!isVisible && "max-md:translate-y-full",
			)}
		>
			<div className="flex flex-row justify-around gap-4 px-4 max-h-[60px] min-h-14 pb-1">
				{footerTabs.map(({ icon: Icon, href, value }, index) => {
					const isHomeTab =
						(pathname === "/" || pathname === "/home") && value === "home";
					const isChatProfile =
						pathname.startsWith("/profile/") && pathname.split("/").length >= 4;
					const isActive = isChatProfile
						? value === "chat"
						: isHomeTab || selectedTab.includes(value);
					const isNewChat = value === "chat" && hasNewChat;
					const strokeWidth = isActive && value === "explore";

					return (
						<div
							className={cn(
								"relative row-flex",
								isActive ? "text-foreground" : "cursor-pointer",
							)}
							onMouseEnter={
								value === "home" || href === "/home"
									? prefetchSessionStatus
									: undefined
							}
							onFocus={
								value === "home" || href === "/home"
									? prefetchSessionStatus
									: undefined
							}
							onTouchStart={
								value === "home" || href === "/home"
									? prefetchSessionStatus
									: undefined
							}
							onClick={() => {
								dispatch(setSelectedTab(value));
								navigate(href);
							}}
							key={index}
						>
							{Icon && (
								<Icon
									{...(strokeWidth && { strokeWidth: 1.2 })}
									className={cn(
										"size-6 text-grey mx-auto",
										isActive && "text-foreground stroke-variant",
									)}
								/>
							)}
							{isNewChat && (
								<div className="absolute top-[15px] right-0 size-2 rounded-full clip-circle bg-accent" />
							)}
						</div>
					);
				})}
			</div>
		</footer>
	);
};

export default Footer;
