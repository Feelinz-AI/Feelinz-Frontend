import { useEffect, useRef } from "react";
import { useCheckSessionStatus } from "@/server/actions/home/useHome";
import { setCurrentHomeScreen } from "@/redux/features/appSlice";
import { useAppDispatch, useAppSelector } from "@/types";
import { TimerProvider } from "@/context/TimerContext";
import { cn } from "@/lib/utils";

import ReadyState from "./Ready";
import CountdownToNextSession from "./CountdownToNextSession";
import FallbackLoader from "@/components/fallback/FallbackLoader";
import withActiveStatusProtection from "@/hocs/withActiveStatusProtection";
import UserPreference from "../_components/dropdown-actions";
import FabulousThree from "./FabulousThree";

function Home() {
	const { mutateAsync: checkSessionStatus, isPending: isCheckingSession } =
		useCheckSessionStatus();
	const { currentHomeScreen } = useAppSelector((state) => state.appState);
	const dispatch = useAppDispatch();
	const isLoadingRef = useRef(true);

	useEffect(() => {
		localStorage.setItem("currentSessionState", currentHomeScreen);
	}, [currentHomeScreen]);

	// Check session status on mount
	useEffect(() => {
		const checkSession = async () => {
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
				isLoadingRef.current = false;
			} catch (error) {
				console.error("Session check failed:", error);
				dispatch(setCurrentHomeScreen("new"));
			}
		};

		checkSession();
		const timer = setInterval(() => checkSession(), 60000); // Check every 60 seconds

		return () => clearInterval(timer);
	}, [checkSessionStatus]);

	useEffect(() => {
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
					className={cn(
						"px-3 py-4 md:px-4 cursor-pointer w-max block relative",
						{
							hidden: currentHomeScreen === "active",
						}
					)}
				>
					<UserPreference />
				</div>

				{currentHomeScreen === "ready" && <ReadyState />}
				{currentHomeScreen === "active" && <FabulousThree />}
				{currentHomeScreen === "expired" && <CountdownToNextSession />}
			</TimerProvider>
		</>
	);
}

export default withActiveStatusProtection(Home);
