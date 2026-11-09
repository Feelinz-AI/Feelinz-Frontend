import { useEffect, useRef } from "react";
import { useSessionStatusQuery } from "@/server/actions/home/useHome";
import { setCurrentHomeScreen } from "@/redux/features/appSlice";
import { useAppDispatch, useAppSelector } from "@/types";
import { TimerProvider } from "@/context/TimerContext";
import { cn } from "@/lib/utils";
import {
	clearDiscoverySession,
	getDiscoverySessionRemainingSeconds,
	markDiscoverySessionEnded,
	timeStringToSeconds,
} from "@/lib/sessionTimer";

import ReadyState from "./Ready";
import CountdownToNextSession from "./CountdownToNextSession";
import UserPreference from "../_components/dropdown-actions";
import FabulousThree from "./FabulousThree";
import TakeABreak from "./TakeABreak";
import withActiveStatusProtection from "@/hocs/withActiveStatusProtection";

function Home() {
	const { currentHomeScreen } = useAppSelector((state) => state.appState);
	const dispatch = useAppDispatch();
	const currentHomeScreenRef = useRef(currentHomeScreen);
	currentHomeScreenRef.current = currentHomeScreen;

	const { data: sessionData } = useSessionStatusQuery(
		currentHomeScreen !== "break",
	);

	useEffect(() => {
		localStorage.setItem("currentSessionState", currentHomeScreen);
	}, [currentHomeScreen]);

	useEffect(() => {
		if (!sessionData || currentHomeScreenRef.current === "break") return;

		const sessionStatus = sessionData?.status;
		const countdown = sessionData?.countdown;

		if (sessionStatus === "expired") {
			if (countdown) {
				const seconds = timeStringToSeconds(countdown);
				if (seconds > 0) {
					markDiscoverySessionEnded(
						Date.now() - (24 * 60 * 60 - seconds) * 1000,
					);
				}
			}
			dispatch(setCurrentHomeScreen("expired"));
		} else if (sessionStatus === "ready") {
			const remaining = getDiscoverySessionRemainingSeconds();
			if (remaining <= 0) {
				clearDiscoverySession();
				dispatch(setCurrentHomeScreen("ready"));
			}
		} else if (sessionStatus === "active") {
			const remaining = getDiscoverySessionRemainingSeconds();
			const activeTarget = localStorage.getItem("fabulousFiveTimer_targetTime");
			const isWindowPassed = activeTarget
				? Date.now() >= parseInt(activeTarget, 10)
				: false;

			if (remaining > 0 || isWindowPassed) {
				markDiscoverySessionEnded();
				dispatch(setCurrentHomeScreen("expired"));
			} else if (currentHomeScreenRef.current !== "expired") {
				dispatch(setCurrentHomeScreen("active"));
			}
		}
	}, [sessionData, dispatch]);

	useEffect(() => {
		if (currentHomeScreenRef.current === "break") return;

		const remaining = getDiscoverySessionRemainingSeconds();
		if (remaining > 0) {
			dispatch(setCurrentHomeScreen("expired"));
			return;
		}

		if (
			localStorage.getItem("nextSessionTimer_targetTime") ||
			localStorage.getItem("discovery_session_ended_at")
		) {
			clearDiscoverySession();
			dispatch(setCurrentHomeScreen("ready"));
			return;
		}

		const saved = localStorage.getItem("currentSessionState");
		if (saved === "active") {
			const activeTarget = localStorage.getItem("fabulousFiveTimer_targetTime");
			if (activeTarget) {
				const activeMs = parseInt(activeTarget, 10);
				if (!Number.isNaN(activeMs) && Date.now() >= activeMs) {
					markDiscoverySessionEnded();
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

	// if (isCheckingSession && isLoadingRef.current)
	// 	return (
	// 		<div className="loader-full">
	// 			<FallbackLoader />
	// 		</div>
	// 	);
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
