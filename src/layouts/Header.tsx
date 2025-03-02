import { Link } from "react-router-dom";
import { useAppSelector } from "@/types/index.d";
import { Logo, LogoIcon, NotificationIcon } from "@/constants/icons";
import { useEffect, useRef } from "react";
import CustomIcon from "@/components/reuseables/CustomIcon";

interface HeaderProps {
	headerTitle?: string;
}

function Header({ headerTitle }: HeaderProps) {
	const { selectedTab } = useAppSelector((state) => state.appState);
	const headerRef = useRef<HTMLDivElement | null>(null);

	useEffect(() => {
		const updateHeaderHeight = () => {
			if (headerRef.current) {
				document.documentElement.style.setProperty(
					"--header-height",
					`${headerRef.current.offsetHeight}px`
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
			className="sticky top-0 bg-background drop-shadow-[0_1px_8px_rgb(0_0_0_/_0.04)] z-[99] w-full"
			style={{ height: "var(--header-height)" }}
		>
			<div className="h-full row-flex-btwn gap-6 py-2.5 px-3 sm:py-3 sm:px-4 mx-auto md:w-[90%]">
				<Link to="/" className="block sm:hidden">
					<CustomIcon icon={LogoIcon} />
				</Link>

				<Link to="/" className="sm:block hidden">
					<Logo className="w-16" />
				</Link>

				<h3 className="font-medium block text-center capitalize sm:hidden">
					{headerTitle
						? headerTitle
						: selectedTab === "home"
						? "Home"
						: selectedTab}
				</h3>

				<Link to="/notifications" className="">
					<CustomIcon icon={NotificationIcon} />
				</Link>
			</div>
		</header>
	);
}

export default Header;
