import { Link } from "react-router-dom";
import { useAppSelector } from "@/types";
import { ArrowBack, Logo, LogoIcon, NotificationIcon } from "@/constants/icons";
import { useEffect, useRef } from "react";
import CustomIcon from "@/components/reuseables/CustomIcon";
import BackArrow from "@/components/reuseables/BackArrow";
import MoreActions, { MoreOptions } from "@/app/_components/more-actions";

interface HeaderProps {
	headerTitle?: string;
	customHeaderComponent?: React.ReactNode;
}

function Header({ headerTitle }: HeaderProps) {
	const { selectedTab, isHeaderVariant } = useAppSelector(
		(state) => state.appState,
	);
	const headerRef = useRef<HTMLDivElement | null>(null);
	const isNewNotification = true;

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

		return () => window.removeEventListener("resize", updateHeaderHeight);
	}, []);

	return (
		<header
			ref={headerRef}
			className="sticky top-0 bg-background drop-shadow-[0_1px_8px_rgb(0_0_0_/_0.04)] z-[99] !max-h-[55px] w-full"
			style={{ height: "var(--header-height)" }}
		>
			<div className="h-full row-flex-btwn gap-6 py-2.5 px-3 sm:py-3 sm:px-4 mx-auto md:w-[90%]">
				{isHeaderVariant ? (
					<div className="block md:hidden ml-0.5">
						<BackArrow>
							<CustomIcon icon={ArrowBack} className="size-5" />
						</BackArrow>
					</div>
				) : (
					<div className="block md:hidden ml-0.5">
						<MoreActions triggerComp={<CustomIcon icon={LogoIcon} />} />
					</div>
				)}

				<Link to="/home" className="md:block hidden">
					<Logo className="w-16" />
				</Link>

				<h3 className="font-medium block text-center capitalize md:hidden">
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

					<MoreOptions />
				</div>
			</div>
		</header>
	);
}

export default Header;
