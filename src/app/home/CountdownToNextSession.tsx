import CustomButton from "@/components/reuseables/CustomButton";
import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useAppDispatch } from "@/types";
import { usePersistedTimer } from "@/hooks/usePersistedTimer";
import { setCurrentHomeScreen } from "@/redux/features/appSlice";

const CountdownToNextSession = () => {
	const dispatch = useAppDispatch();
	// 24-hour countdown timer
	const { timeLeft, formatTime } = usePersistedTimer(
		// 24-hour countdown timer
		24 * 60 * 60,
		"nextSessionTimer",
		() => {
			dispatch(setCurrentHomeScreen("ready"));
			localStorage.setItem("lastVisit", new Date().toDateString());
		}
	);

	useEffect(() => {
		if (timeLeft <= 0) {
			dispatch(setCurrentHomeScreen("ready"));
		}
	}, [timeLeft, dispatch]);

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
