import { Outlet, useLocation } from "react-router-dom";
import { createContext, Suspense, useEffect, useRef, useState } from "react";

import Footer from "./Footer";
import FallbackLoader from "@/components/fallback/FallbackLoader";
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
	const isConversationPage =
		pathname.startsWith("/chat/") && pathname !== "/chat";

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
			<Header />

			<div className="md:grid grid-cols-[280px_1fr] xl:grid-cols-[400px_1fr] overflow-hidden h-[calc(100svh-var(--header-height))]">
				<div className="overflow-x-hidden relative hidden overflow-y-auto md:block border-r border-border">
					<Sidebar />
				</div>

				<ScrollContext.Provider value={{ scrollRef }}>
					<div ref={scrollRef} className="page-height">
						<Suspense fallback={<FallbackLoader />}>
							<Outlet />
						</Suspense>
					</div>
				</ScrollContext.Provider>

				{!isConversationPage && <Footer isVisible={isVisible} />}
			</div>
		</>
	);
}
