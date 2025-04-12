import { Outlet, useLocation } from "react-router-dom";
import { Suspense, useEffect, useRef, useState } from "react";

import Footer from "./Footer";
import FallbackLoader from "@/components/fallback/FallbackLoader";
import Sidebar from "./Sidebar";
import Header from "./Header";

export default function DashboardLayout() {
	const scrollRef = useRef<HTMLDivElement>(null);
	const { pathname } = useLocation();

	const [isVisible, setIsVisible] = useState(true);
	const [lastScrollY, setLastScrollY] = useState(0);
	const isChatPage = pathname.startsWith("/chat");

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

			<div className="md:grid grid-cols-[280px_1fr] xl:grid-cols-[400px_1fr]  overflow-hidden h-screen">
				<div className="overflow-x-hidden relative hidden overflow-y-auto md:block border-r border-border">
					<Sidebar />
				</div>

				<div
					ref={scrollRef}
					className="w-full h-[calc(100svh-var(--header-height))] flex-1 overflow-x-clip overflow-y-auto"
				>
					<Suspense fallback={<FallbackLoader />}>
						<Outlet />
					</Suspense>
				</div>

				{!isChatPage && <Footer isVisible={isVisible} />}
			</div>
		</>
	);
}
