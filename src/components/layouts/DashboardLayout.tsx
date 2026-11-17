import { Outlet, useLocation } from "react-router-dom";
import { createContext, Suspense, useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";
import { isConversationRoute, isProfileRoute } from "@/lib/routes";
import Footer from "./Footer";
import FallbackLoader from "@/components/fallback/FallbackLoader";
import ErrorBoundary from "@/components/fallback/ErrorBoundary";
import Sidebar from "./Sidebar";
import Header from "./Header";

export const ScrollContext = createContext<{
	scrollRef: React.RefObject<HTMLDivElement>;
}>({
	scrollRef: { current: null },
});

export default function DashboardLayout() {
	const scrollRef = useRef<HTMLDivElement>(null);
	const { pathname } = useLocation();

	const [isVisible, setIsVisible] = useState(true);
	const [lastScrollY, setLastScrollY] = useState(0);
	const isConversationPage = isConversationRoute(pathname);
	const isProfilePage = isProfileRoute(pathname);

	const hideHeader = [isConversationPage, isProfilePage].some(Boolean);

	useEffect(() => {
		const handleScroll = () => {
			if (scrollRef.current) {
				const currentScrollY = scrollRef.current.scrollTop;

				if (currentScrollY === 0) {
					setIsVisible(true);
				} else if (currentScrollY > lastScrollY) {
					// Scrolling down
					setIsVisible(false);
				} else {
					// Scrolling up
					setIsVisible(true);
				}

				setLastScrollY(currentScrollY);
			}
		};

		const scrollContainer = scrollRef.current;
		if (scrollContainer) {
			scrollContainer.addEventListener("scroll", handleScroll, {
				passive: true,
			});
		}

		return () => {
			if (scrollContainer) {
				scrollContainer.removeEventListener("scroll", handleScroll);
			}
		};
	}, [isVisible, lastScrollY, scrollRef]);

	return (
		<>
			<div
				className={cn(
					"md:grid grid-cols-[280px_1fr] xl:grid-cols-[400px_1fr] overflow-hidden h-[100svh] min-w-[280px] [transform:translateZ(0px)]",
					// "max-w-[1800px] mx-auto",
					// hideHeader ? "h-[100svh]" : "h-[calc(100svh-var(--header-height))]",
				)}
			>
				<div className="overflow-x-hidden relative hidden h-svh overflow-y-auto md:flex flex-col border-r border-border">
					<Sidebar />
				</div>

				<ScrollContext.Provider value={{ scrollRef }}>
					<div ref={scrollRef} className="page-height">
						<ErrorBoundary resetKeys={[pathname]}>
							<Suspense fallback={<FallbackLoader />}>
								{!hideHeader && <Header />}
								<Outlet />
							</Suspense>
						</ErrorBoundary>
					</div>
				</ScrollContext.Provider>

				{!isConversationPage && <Footer isVisible={isVisible} />}
			</div>
		</>
	);
}
