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
	}, [checkSession]);

	useEffect(() => {
		if (currentHomeScreenRef.current === "break") return;

		const nextTarget = localStorage.getItem("nextSessionTimer_targetTime");
		if (nextTarget) {
			const targetMs = parseInt(nextTarget, 10);
			if (!Number.isNaN(targetMs)) {
				if (Date.now() >= targetMs) {
					localStorage.removeItem("nextSessionTimer");
					localStorage.removeItem("nextSessionTimer_targetTime");
					localStorage.setItem("currentSessionState", "ready");
					dispatch(setCurrentHomeScreen("ready"));
				} else {
					dispatch(setCurrentHomeScreen("expired"));
				}
				return;
			}
		}

		const saved = localStorage.getItem("currentSessionState");
		if (saved === "active") {
			const activeTarget = localStorage.getItem("fabulousFiveTimer_targetTime");
			if (activeTarget) {
				const activeMs = parseInt(activeTarget, 10);
				if (!Number.isNaN(activeMs) && Date.now() >= activeMs) {
					const target24h = Date.now() + 24 * 60 * 60 * 1000;
					localStorage.setItem("nextSessionTimer_targetTime", String(target24h));
					localStorage.setItem("nextSessionTimer", String(24 * 60 * 60));
					localStorage.removeItem("fabulousFiveTimer");
					localStorage.removeItem("fabulousFiveTimer_targetTime");
					localStorage.setItem("currentSessionState", "expired");
					dispatch(setCurrentHomeScreen("expired"));
					return;
				}
			}
			dispatch(setCurrentHomeScreen("active"));
		} else if (saved === "expired") {
			dispatch(setCurrentHomeScreen("expired"));
		} else {
			dispatch(setCurrentHomeScreen("ready"));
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
						hidden: currentHomeScreen !== "active",
					})}
				>
					<UserPreference />
				</div>

				{/* {true && <FabulousThree />} */}

				{currentHomeScreen === "ready" && <ReadyState />}
				{currentHomeScreen === "active" && <FabulousThree />}
				{currentHomeScreen === "expired" && <CountdownToNextSession />}
				{currentHomeScreen === "break" && <TakeABreak />}
			</TimerProvider>
		</>
	);
}

export default withActiveStatusProtection(Home);
