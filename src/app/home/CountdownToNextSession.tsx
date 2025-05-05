import CustomButton from "@/components/reuseables/CustomButton";
import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useAppDispatch } from "@/types";
import { usePersistedTimer } from "@/hooks/usePersistedTimer";
import { setCurrentHomeScreen } from "@/redux/features/appSlice";
import {
	useCheckSessionStatus,
	useResetDailySession,
} from "@/server/actions/home/useHome";

const CountdownToNextSession = () => {
	const dispatch = useAppDispatch();
	const { mutateAsync: resetSession } = useResetDailySession();
	const { mutateAsync: checkSessionStatus } = useCheckSessionStatus();

	// 24-hour countdown timer
	const { timeLeft, formatTime } = usePersistedTimer(
		// 24-hour countdown timer
		24 * 60 * 60,
		"nextSessionTimer",
		() => {
			resetSession().then(() => {
				dispatch(setCurrentHomeScreen("ready"));
				localStorage.setItem("lastVisit", new Date().toDateString());
				localStorage.setItem("nextSessionTimer", "0");
			});
		}
	);

	useEffect(() => {
		if (timeLeft <= 0) {
			checkSessionStatus().then((res) => {
				const status = res?.data?.status;
				// const countdown = res?.data?.countdown
				if (status === "ready") {
					dispatch(setCurrentHomeScreen("ready"));
					localStorage.setItem("lastVisit", new Date().toDateString());
				}
			});
		}
	}, [timeLeft, checkSessionStatus, dispatch]);

	return (
		<>
			<div className="page-container h-[73vh] md:h-[80vh] !py-6">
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
