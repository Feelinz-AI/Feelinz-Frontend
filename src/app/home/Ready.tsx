import CustomButton from "@/components/reuseables/CustomButton";
import { DEFAULT_COUNTER } from "@/constants/data";
import { useAuth } from "@/context/AuthContext";
import { useTimer } from "@/context/TimerContext";
import { useCreateNewSession } from "@/server/actions/home/useHome";
import { useAppDispatch } from "@/types";
import { clearDiscoverySession } from "@/lib/sessionTimer";
import { setCurrentHomeScreen } from "@/redux/features/appSlice";

// Countdown to Zero (Initial State)
const ReadyState = () => {
	const dispatch = useAppDispatch();
	const { user } = useAuth();

	const { mutateAsync: createNewSession, isPending } = useCreateNewSession();
	const { resetTimer } = useTimer();

	const handleEnter = async () => {
		clearDiscoverySession();
		try {
			const res = await createNewSession();

			if (res?.status === 200) {
				dispatch(setCurrentHomeScreen("active"));
				localStorage.setItem("currentSessionState", "active");
				resetTimer("fabulousFiveTimer", DEFAULT_COUNTER); // Reset timer to 30 seconds
				return;
			}
		} catch (error) {
			console.error("Failed to create session:", error);
		}
		dispatch(setCurrentHomeScreen("active"));
		localStorage.setItem("currentSessionState", "active");
		resetTimer("fabulousFiveTimer", DEFAULT_COUNTER);
	};

	return (
		<>
			<div className="page-container h-[73vh] md:h-[80vh] !py-6">
				<div className="size-full grid place-items-center">
					<div className="flex-column items-center gap-6 max-sm:px-1.5">
						<h3 className="text-center font-semibold max-w-[30ch]">
							It's go time !
						</h3>

						<h1 className="my-6 text-center">00 h : 00 m : 00 s</h1>

						<p className="leading-5 max-w-[50ch] text-center px-1">
							Based on your partner preferences, our algorithm has carefully
							selected 7 amazing{" "}
							{user?.gender === "male"
								? "ladies"
								: user?.gender === "female"
									? "guys"
									: "people"}{" "}
							for you to bump into today... make mama proud
						</p>

						<CustomButton
							title="Let's go"
							onClick={handleEnter}
							isLoading={isPending}
							disabled={isPending}
							className="mt-4"
						/>
					</div>
				</div>
			</div>
		</>
	);
};

export default ReadyState;
