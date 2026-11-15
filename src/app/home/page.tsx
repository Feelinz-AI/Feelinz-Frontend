import { useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
	homeQueryKeys,
	useSessionStatusQuery,
} from "@/server/actions/home/useHome";
import { setCurrentHomeScreen } from "@/redux/features/appSlice";
import { useAppDispatch, useAppSelector } from "@/types";
import { TimerProvider } from "@/context/TimerContext";
import { cn } from "@/lib/utils";
import {
	clearDiscoverySession,
	getDiscoverySessionRemainingSeconds,
	markDiscoverySessionEnded,
	SESSION_CADENCE_MS,
	SESSION_CADENCE_SECONDS,
	timeStringToSeconds,
} from "@/lib/sessionTimer";

import ReadyState from "./Ready";
import CountdownToNextSession from "./CountdownToNextSession";
import UserPreference from "../_components/dropdown-actions";
import FabulousThree from "./FabulousThree";
import TakeABreak from "./TakeABreak";
import withActiveStatusProtection from "@/hocs/withActiveStatusProtection";

function Home() {
	const dispatch = useAppDispatch();
	const queryClient = useQueryClient();
	const { currentHomeScreen } = useAppSelector((state) => state.appState);
	const currentHomeScreenRef = useRef(currentHomeScreen);
	currentHomeScreenRef.current = currentHomeScreen;

	const { data: sessionData, dataUpdatedAt: sessionDataUpdatedAt } =
		useSessionStatusQuery(currentHomeScreen !== "break");

	useEffect(() => {
		localStorage.setItem("currentSessionState", currentHomeScreen);
	}, [currentHomeScreen]);

	useEffect(() => {
		if (!sessionData || currentHomeScreenRef.current === "break") return;

		const endedAtStr = localStorage.getItem("discovery_session_ended_at");
		const endedAtMs = endedAtStr ? parseInt(endedAtStr, 10) : 0;
		if (
			endedAtMs &&
			!Number.isNaN(endedAtMs) &&
			sessionDataUpdatedAt > 0 &&
			sessionDataUpdatedAt < endedAtMs
		) {
			return;
		}

		const sessionStatus = sessionData?.status;
		const countdown = sessionData?.countdown;

		if (sessionStatus === "expired") {
			if (countdown) {
				// DEV/TESTING: Clamp backend countdown to SESSION_CADENCE_SECONDS so backend's 50h does not override 3min test timer
				const maxCadenceSeconds = SESSION_CADENCE_SECONDS;
				const rawSeconds = timeStringToSeconds(countdown);
				const seconds = Math.min(rawSeconds, maxCadenceSeconds);

				if (seconds > 0) {
					markDiscoverySessionEnded(
						Date.now() - (SESSION_CADENCE_MS - seconds * 1000),
					);
					dispatch(setCurrentHomeScreen("expired"));
				} else if (currentHomeScreenRef.current !== "active") {
					clearDiscoverySession();
					dispatch(setCurrentHomeScreen("ready"));
				}
			} else {
				dispatch(setCurrentHomeScreen("expired"));
			}
		} else if (sessionStatus === "ready") {
			if (currentHomeScreenRef.current !== "active") {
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
				queryClient.invalidateQueries({
					queryKey: homeQueryKeys.sessionStatus(),
				});
			} else if (currentHomeScreenRef.current !== "expired") {
				dispatch(setCurrentHomeScreen("active"));
			}
		}
	}, [sessionData, sessionDataUpdatedAt, dispatch, queryClient]);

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
					queryClient.invalidateQueries({
						queryKey: homeQueryKeys.sessionStatus(),
					});
					return;
				}
			}
			dispatch(setCurrentHomeScreen("active"));
		} else if (saved === "expired") {
			dispatch(setCurrentHomeScreen("expired"));
		} else {
			dispatch(setCurrentHomeScreen("ready"));
		}
	}, [dispatch, queryClient]);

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
						// hidden: currentHomeScreen !== "active",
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
