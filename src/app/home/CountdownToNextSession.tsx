import CustomButton from "@/components/reuseables/CustomButton";
import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { useAppDispatch } from "@/types";
import { setCurrentHomeScreen } from "@/redux/features/appSlice";
import { useCheckSessionStatus } from "@/server/actions/home/useHome";
import { useTimer } from "@/context/TimerContext";
import FallbackLoader from "@/components/fallback/FallbackLoader";

const timeStringToMilliseconds = (timeString: string): number => {
	const [hours, minutes, seconds] = timeString.split(":").map(Number);
	return (hours * 3600 + minutes * 60 + seconds) * 1000;
};

const CountdownToNextSession = () => {
	const dispatch = useAppDispatch();
	const { mutateAsync: checkSessionStatus } = useCheckSessionStatus();
	const { createTimer, resetTimer } = useTimer();
	const isLoadingRef = useRef(true);

	const { timeLeft, formatTime } = createTimer({
		key: "nextSessionTimer",
		initialTime: 24 * 60 * 60,
		formatType: "full",
	});

	useEffect(() => {
		if (timeLeft <= 0) {
			checkSessionStatus().then((res) => {
				const status = res?.data?.status;
				// const countdown = res?.data?.countdown
				if (status === "ready") {
					dispatch(setCurrentHomeScreen("ready"));
					localStorage.setItem("lastVisit", new Date().toDateString());
					localStorage.setItem("nextSessionTimer", "0");
				}
			});
		}
	}, [timeLeft, checkSessionStatus, dispatch]);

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
					const timeInMilliseconds = timeStringToMilliseconds(timeFromBackend);
					resetTimer("nextSessionTimer", Math.floor(timeInMilliseconds / 1000));
				}

				isLoadingRef.current = false;
			} catch (error) {
				console.error("Session check failed:", error);
							// dispatch(setCurrentHomeScreen("new"));
				isLoadingRef.current = false;
			}
		};

		checkSession();
	}, [checkSessionStatus, resetTimer]);

	if (isLoadingRef.current)
		return (
			<div className="h-[70vh] md:h-[80vh]">
				<FallbackLoader />
			</div>
		);

	return (
		<>
			<div className="page-container h-[70vh] md:h-[80vh] !py-6">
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
