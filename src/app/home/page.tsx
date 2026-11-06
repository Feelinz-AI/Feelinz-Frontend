import { useCallback, useEffect, useRef } from "react";
import { useCheckSessionStatus } from "@/server/actions/home/useHome";
import { setCurrentHomeScreen } from "@/redux/features/appSlice";
import { useAppDispatch, useAppSelector } from "@/types";
import { TimerProvider } from "@/context/TimerContext";
import { cn } from "@/lib/utils";

import ReadyState from "./Ready";
import CountdownToNextSession from "./CountdownToNextSession";
import FallbackLoader from "@/components/fallback/FallbackLoader";
import UserPreference from "../_components/dropdown-actions";
import FabulousThree from "./FabulousThree";
import TakeABreak from "./TakeABreak";
import withActiveStatusProtection from "@/hocs/withActiveStatusProtection";

function Home() {
	const { mutateAsync: checkSessionStatus, isPending: isCheckingSession } =
		useCheckSessionStatus();
	const { currentHomeScreen } = useAppSelector((state) => state.appState);
	const dispatch = useAppDispatch();
	const isLoadingRef = useRef(true);
	const currentHomeScreenRef = useRef(currentHomeScreen);
	currentHomeScreenRef.current = currentHomeScreen;

	useEffect(() => {
		localStorage.setItem("currentSessionState", currentHomeScreen);
	}, [currentHomeScreen]);

	const checkSession = useCallback(async () => {
		try {
			const res = await checkSessionStatus();

			if (res?.status !== 200)
				throw new Error(res?.message || "Something went wrong");
			const sessionStatus = res?.data?.status;

			const newState =
				sessionStatus === "active"
					? "active"
					: sessionStatus === "ready"
						? "ready"
						: "expired";
			dispatch(setCurrentHomeScreen(newState));
		} catch (error) {
			console.error("Session check failed:", error);
		} finally {
			isLoadingRef.current = false;
		}
	}, [checkSessionStatus, dispatch]);

	// Check session status on mount
	useEffect(() => {
		if (currentHomeScreenRef.current === "break") {
			isLoadingRef.current = false;
			return;
		}

		checkSession();
		const timer = setInterval(() => checkSession(), 60000); // Check every 60 seconds

		return () => clearInterval(timer);
	}, [checkSessionStatus]);

	useEffect(() => {
		if (currentHomeScreenRef.current === "break") return;
		// Initialize to "ready" for first daily visit
		const lastVisit = localStorage.getItem("lastVisit");
		const today = new Date().toDateString();
		if (!lastVisit || lastVisit !== today) {
			dispatch(setCurrentHomeScreen("ready"));
			localStorage.setItem("lastVisit", today);
		}
	}, [dispatch]);

	if (isCheckingSession && isLoadingRef.current)
		return (
			<div className="loader-full">
				<FallbackLoader />
			</div>
		);
	return (
		<>
			<TimerProvider>
				<div
					className={cn("pt-6 md:pt-10 px-3 pb-3", {
						hidden: currentHomeScreen === "break",
					})}
				>
					<UserPreference />
				</div>

				{true && <FabulousThree />}

				{currentHomeScreen === "ready" && <ReadyState />}
				{currentHomeScreen === "active" && <FabulousThree />}
				{currentHomeScreen === "expired" && <CountdownToNextSession />}
				{currentHomeScreen === "break" && <TakeABreak />}
			</TimerProvider>
		</>
	);
}

// export default withActiveStatusProtection(Home);
export default Home;
