import { useAppDispatch, useAppSelector } from "@/types/";
import { Suspense, useEffect, useMemo } from "react";
import {
	setIsHeaderVariant,
	setNetwork,
	setScreenSize,
	setSelectedTab,
} from "@/redux/features/appSlice";
import { Outlet, useLocation } from "react-router-dom";
import { Toaster } from "@/components/ui/sonner";
import { matchPath } from "react-router-dom";
import FallbackLoader from "@/components/fallback/FallbackLoader";

const headerVariantPaths = [
	// "/chat", should be conversation path
	"/friends",
	"/notifications",
	"/bookmarks",
	"/settings",
	"/profile/:user_id",
	"/profile/:user_id/:chat_id",
];

function LayoutProvider() {
	const dispatch = useAppDispatch();
	const { screenSize } = useAppSelector((state) => state.appState);
	const { pathname } = useLocation();
	const path = pathname.split("/")[1];

	const isHeaderVariant = useMemo(() => {
		return headerVariantPaths.some(
			(path) => !!matchPath({ path, end: false }, pathname),
		);
	}, [pathname]);

	useEffect(() => {
		dispatch(setIsHeaderVariant(isHeaderVariant));
		dispatch(setSelectedTab(path === "" ? "Home" : path));
	}, [pathname, isHeaderVariant, path]);

	useEffect(() => {
		const updateNetwork = () => {
			dispatch(setNetwork(navigator.onLine));
		};
		const getScreenSize = () => {
			dispatch(setScreenSize(window?.innerWidth));
		};

		getScreenSize();
		updateNetwork();

		window.addEventListener("resize", getScreenSize);
		window.addEventListener("online", updateNetwork);
		window.addEventListener("offline", updateNetwork);

		return () => {
			window.removeEventListener("resize", getScreenSize);
			window.removeEventListener("online", updateNetwork);
			window.removeEventListener("offline", updateNetwork);
		};
	}, []);

	return (
		<>
			<div className="wrapper font-inter max-w-[1800px] mx-auto">
				<Suspense fallback={<FallbackLoader />}>
					<Outlet />
				</Suspense>
			</div>
			<Toaster
				// richColors
				position={screenSize < 768 ? "top-center" : "bottom-right"}
				duration={3000}
				toastOptions={{
					style: { padding: "0.8rem" },
					className: "my-toast",
					classNames: {
						toast: "sonner-toast",
						success: "sonner-toast-success",
						loading: "sonner-toast-loading",
						info: "sonner-toast-info",
						error: "sonner-toast-error",
						warning: "sonner-toast-warning",
					},
				}}
			/>
		</>
	);
}

export default LayoutProvider;
