import { Link } from "react-router-dom";
import { useAppSelector } from "@/types";
import { Logo, NotificationIcon } from "@/constants/icons";
// import { getUnreadNotificationsCount } from "@/constants/data";
import { useEffect, useMemo, useRef } from "react";
import { Ellipsis } from "lucide-react";
import CustomIcon from "@/components/reuseables/CustomIcon";
import MoreActions from "@/app/_components/more-actions";
import { useGetAllNotifications } from "@/server/actions/notifications/useNotification";

interface HeaderProps {
	headerTitle?: string;
	customHeaderComponent?: React.ReactNode;
}

function Header({ headerTitle }: HeaderProps) {
	const { selectedTab } = useAppSelector((state) => state.appState);
	const headerRef = useRef<HTMLDivElement | null>(null);

	const { data: notificationsData } = useGetAllNotifications();

	const unreadCount = useMemo(() => {
		const flattened =
			notificationsData?.pages?.flatMap(
				(page: { notifications?: NotificationType[] }) =>
					page?.notifications || [],
			) || [];
		return flattened.filter((n: NotificationType) => !n?.read_at).length;
	}, [notificationsData]);

	// const [unreadCount, setUnreadCount] = useState<number>(() =>
	// 	getUnreadNotificationsCount(),
	// );

	// useEffect(() => {
	// 	const handleNotificationUpdate = () => {
	// 		setUnreadCount(getUnreadNotificationsCount());
	// 	};
	// 	window.addEventListener(
	// 		"feelinz_notifications_updated",
	// 		handleNotificationUpdate,
	// 	);
	// 	return () =>
	// 		window.removeEventListener(
	// 			"feelinz_notifications_updated",
	// 			handleNotificationUpdate,
	// 		);
	// }, []);

	const isNewNotification = unreadCount > 0;

	useEffect(() => {
		const updateHeaderHeight = () => {
			if (headerRef.current) {
				document.documentElement.style.setProperty(
					"--header-height",
					`${headerRef.current.offsetHeight}px`,
				);
			}
		};

		updateHeaderHeight();
		window.addEventListener("resize", updateHeaderHeight);

		return () => {
			window.removeEventListener("resize", updateHeaderHeight);
			// document.documentElement.style.setProperty("--header-height", "0px");
		};
	}, []);

	return (
		<header
			ref={headerRef}
			className="sticky top-0 bg-background drop-shadow-[0_1px_8px_rgb(0_0_0_/_0.04)] z-[99] !max-h-[55px] w-full"
			style={{ height: "var(--header-height)" }}
		>
			<div className="h-full row-flex-btwn gap-6 py-2.5 px-3 sm:py-3 sm:px-4">
				{/* {isHeaderVariant ? (
					<div className="block md:hidden ml-0.5">
						<BackArrow>
							<CustomIcon icon={ArrowBack} className="size-5" />
						</BackArrow>
					</div>
				) : (
					<div className="block md:hidden ml-0.5">
						<MoreActions triggerComp={<CustomIcon icon={LogoIcon} />} />
					</div>
				)} */}

				<Link to="/home" className="block visible md:invisible">
					<Logo className="w-16" />
				</Link>

				<h3 className="font-medium text-center capitalize hidden">
					{headerTitle ? headerTitle : selectedTab}
				</h3>

				<div className="row-flex gap-3.5 sm:gap-4">
					<Link to="/notifications" className="relative">
						<CustomIcon
							icon={NotificationIcon}
							className="text-foreground stroke-variant"
						/>

						{isNewNotification && (
							<div className="absolute top-0 right-[3px] size-2 rounded-full clip-circle bg-accent" />
						)}
					</Link>

					{/* <MoreOptions /> */}

					<div className="block md:hidden">
						<MoreActions triggerComp={<CustomIcon icon={Ellipsis} />} />
					</div>
				</div>
			</div>
		</header>
	);
}

export default Header;
