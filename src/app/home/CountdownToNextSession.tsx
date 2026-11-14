import CustomButton from "@/components/reuseables/CustomButton";
import { useCallback, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAppDispatch } from "@/types";
import { setCurrentHomeScreen } from "@/redux/features/appSlice";
import { useCheckSessionStatus } from "@/server/actions/home/useHome";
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

	useEffect(() => {
		if (timeLeft <= 0) {
			handleNextSessionExpire();
		}
	}, [timeLeft, handleNextSessionExpire]);

	useEffect(() => {
		const checkSession = async () => {
			try {
				const res = await checkSessionStatus();

				if (res?.status !== 200) {
					throw new Error(res?.message || "Something went wrong");
				}

				const sessionStatus = res?.data?.status;
				const timeFromBackend = res?.data?.countdown; // e.g., "22:51:02"

				if (sessionStatus === "expired" && timeFromBackend) {
					// const seconds = timeStringToSeconds(timeFromBackend);
					// DEV/TESTING: Clamp backend countdown to SESSION_CADENCE_SECONDS so backend's 50h does not override 3min test timer
					const maxCadenceSeconds = SESSION_CADENCE_SECONDS;
					const rawSeconds = timeStringToSeconds(timeFromBackend);
					const seconds = Math.min(rawSeconds, maxCadenceSeconds);

					if (seconds > 0) {
						markDiscoverySessionEnded(
							Date.now() - (SESSION_CADENCE_MS - seconds * 1000),
						);
						resetTimer("nextSessionTimer", seconds);
					}
				} else if (sessionStatus === "ready") {
					const localRemaining = getDiscoverySessionRemainingSeconds();
					if (localRemaining <= 0) {
						clearDiscoverySession();
						dispatch(setCurrentHomeScreen("ready"));
					}
				}
			} catch (error) {
				console.error("Session check failed, preserving local timer:", error);
			}
		};

		checkSession();
	}, [checkSessionStatus, resetTimer, dispatch]);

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
