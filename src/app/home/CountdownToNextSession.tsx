import CustomButton from "@/components/reuseables/CustomButton";
import { useCallback, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { useAppDispatch } from "@/types";
import { setCurrentHomeScreen } from "@/redux/features/appSlice";
import {
	useCheckSessionStatus,
	useSessionStatusQuery,
} from "@/server/actions/home/useHome";
import { useTimer } from "@/context/TimerContext";
import {
	clearDiscoverySession,
	getDiscoverySessionRemainingSeconds,
	markDiscoverySessionEnded,
	SESSION_CADENCE_MS,
	SESSION_CADENCE_SECONDS,
	timeStringToSeconds,
} from "@/lib/sessionTimer";

const CountdownToNextSession = () => {
	const dispatch = useAppDispatch();
	const { mutateAsync: checkSessionStatus } = useCheckSessionStatus();
	const { data: sessionData, dataUpdatedAt: sessionDataUpdatedAt } =
		useSessionStatusQuery(true);
	const { createTimer, resetTimer } = useTimer();

	const storedRemaining = getDiscoverySessionRemainingSeconds();
	// DEV/TESTING: 3 mins (180s) countdown instead of 24 hours (revert to 24 * 60 * 60 for production)
	const initialTime =
		storedRemaining > 0 ? storedRemaining : SESSION_CADENCE_SECONDS;

	const handleNextSessionExpire = useCallback(() => {
		clearDiscoverySession();
		dispatch(setCurrentHomeScreen("ready"));

		checkSessionStatus()
			.then((res) => {
				const status = res?.data?.status;
				if (status && status !== "ready") {
					dispatch(setCurrentHomeScreen(status));
				}
			})
			.catch(() => {});
	}, [checkSessionStatus, dispatch]);

	const { timeLeft, formatTime } = createTimer({
		key: "nextSessionTimer",
		initialTime,
		formatType: "full",
		onExpire: handleNextSessionExpire,
	});
	const timeLeftRef = useRef(timeLeft);
	timeLeftRef.current = timeLeft;

	useEffect(() => {
		if (timeLeft <= 0) {
			handleNextSessionExpire();
		}
	}, [timeLeft, handleNextSessionExpire]);

	useEffect(() => {
		if (!sessionData) return;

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
		const timeFromBackend = sessionData?.countdown;

		if (sessionStatus === "ready") {
			clearDiscoverySession();
			resetTimer("nextSessionTimer", 0);
			dispatch(setCurrentHomeScreen("ready"));
			return;
		}

		if (sessionStatus === "expired" && timeFromBackend) {
			// DEV/TESTING: Clamp backend countdown to SESSION_CADENCE_SECONDS so backend's 50h does not override 3min test timer
			const maxCadenceSeconds = SESSION_CADENCE_SECONDS;
			const rawSeconds = timeStringToSeconds(timeFromBackend);
			const elapsedSeconds =
				sessionDataUpdatedAt > 0
					? Math.max(0, Math.floor((Date.now() - sessionDataUpdatedAt) / 1000))
					: 0;
			const seconds = Math.max(
				0,
				Math.min(rawSeconds, maxCadenceSeconds) - elapsedSeconds,
			);

			if (seconds > 0) {
				if (Math.abs(seconds - timeLeftRef.current) > 2) {
					markDiscoverySessionEnded(
						Date.now() - (SESSION_CADENCE_MS - seconds * 1000),
					);
					resetTimer("nextSessionTimer", seconds);
				}
			} else {
				clearDiscoverySession();
				resetTimer("nextSessionTimer", 0);
				dispatch(setCurrentHomeScreen("ready"));
			}
		}
	}, [sessionData, sessionDataUpdatedAt, resetTimer, dispatch]);

	return (
		<>
			<div className="page-container  h-[calc(100svh-(var(--header-height)+100px))] !py-6">
				<div className="w-full grid h-full place-items-center">
					<div className="flex-column items-center gap-6 max-sm:px-1.5">
						<p>New Session opens in</p>

						<h1 className="my-6 text-center">{formatTime()}</h1>

						<Link to={"/explore"} className="mt-4">
							<CustomButton
								title="In the meantime, get prepared here"
								className="max-w-[50ch] text-center"
							/>
						</Link>
					</div>
				</div>
			</div>
		</>
	);
};

export default CountdownToNextSession;
