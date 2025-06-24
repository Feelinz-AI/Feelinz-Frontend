import {
	createContext,
	useContext,
	useEffect,
	useState,
	ReactNode,
} from "react";
import { useAppDispatch } from "@/types";
import { useRetrieveRandomChat } from "@/server/actions/chat/useChat";
import { useNavigate } from "react-router-dom";
import { setCurrentHomeScreen } from "@/redux/features/appSlice";
import { useCheckSessionStatus } from "@/server/actions/home/useHome";
import useUser from "@/hooks/useUser";

interface TimerState {
	timeLeft: number;
	formatTime: () => string;
	setTimeLeft: (time: number) => void;
}

interface TimerContextType {
	timers: {
		nextSessionTimer: TimerState;
		fabulousFiveTimer: TimerState;
	};
}

const TimerContext = createContext<TimerContextType | undefined>(undefined);

export const TestTimerProvider = ({ children }: { children: ReactNode }) => {
	const dispatch = useAppDispatch();
	const navigate = useNavigate();
	const { userInfo } = useUser();
	const { mutateAsync: checkSessionStatus } = useCheckSessionStatus();
	const { mutateAsync: retrieveRandomChat } = useRetrieveRandomChat();

	const createTimer = (
		key: string,
		initialTime: number,
		formatType: "full" | "seconds",
		onExpire: () => void
	): TimerState => {
		const [timeLeft, setTimeLeft] = useState(() => {
			const saved = localStorage.getItem(key);
			return saved ? parseInt(saved, 10) : initialTime;
		});

		useEffect(() => {
			if (timeLeft <= 0) {
				onExpire();
				return;
			}

			const timer = setInterval(() => {
				setTimeLeft((prev) => {
					const newTime = prev - 1;
					localStorage.setItem(key, newTime.toString());
					return newTime;
				});
			}, 1000);

			return () => clearInterval(timer);
		}, [timeLeft, key]);

		const formatTime = () => {
			if (formatType === "seconds") {
				return `${timeLeft} s`;
			}

			const hours = Math.floor(timeLeft / 3600)
				.toString()
				.padStart(2, "0");
			const minutes = Math.floor((timeLeft % 3600) / 60)
				.toString()
				.padStart(2, "0");
			const seconds = (timeLeft % 60).toString().padStart(2, "0");
			return `${hours} h : ${minutes} m : ${seconds} s`;
		};

		return { timeLeft, formatTime, setTimeLeft };
	};

	const timers: TimerContextType["timers"] = {
		nextSessionTimer: createTimer(
			"nextSessionTimer",
			24 * 60 * 60,
			"full",
			() => {
				checkSessionStatus().then((res: any) => {
					const status = res?.data?.status;
					if (status === "ready") {
						dispatch(setCurrentHomeScreen("ready"));
						localStorage.setItem("lastVisit", new Date().toDateString());
						localStorage.setItem("nextSessionTimer", "0");
					}
				});
			}
		),
		fabulousFiveTimer: createTimer(
			"fabulousFiveTimer",
			15,
			"seconds",
			async () => {
				const activeChats = userInfo?.active_chats || 0;
				const profiles = []; // Assume profiles are fetched elsewhere or passed as props
				if (activeChats >= 3 || profiles.length === 0) {
					dispatch(setCurrentHomeScreen("expired"));
					return;
				}

				try {
					const res = await retrieveRandomChat();
					if (res?.status !== 200) {
						throw new Error(res?.message || "Failed to retrieve random chat");
					}
					navigate(`/chat/${res.data.id}`, { replace: true });
					dispatch(setCurrentHomeScreen("expired"));
				} catch (err) {
					console.error("Failed to retrieve random chat:", err);
					dispatch(setCurrentHomeScreen("expired"));
				}
			}
		),
	};

	return (
		<TimerContext.Provider value={{ timers }}>{children}</TimerContext.Provider>
	);
};

export const useTestTimer = (
	timerKey: "nextSessionTimer" | "fabulousFiveTimer"
) => {
	const context = useContext(TimerContext);
	if (!context) {
		throw new Error("useTimer must be used within a TimerProvider");
	}
	return context.timers[timerKey];
};
