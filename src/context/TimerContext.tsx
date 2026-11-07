import {
	createContext,
	useContext,
	useRef,
	useState,
	useEffect,
	useCallback,
	ReactNode,
} from "react";

interface TimerState {
	timeLeft: number;
	formatTime: () => string;
	setTimeLeft: (time: number) => void;
}

interface TimerContextType {
	createTimer: ({ key, initialTime, formatType }: TimerConfig) => TimerState;
	resetTimer: (timerKey: string, initialTime: number) => void;
}

interface TimerConfig {
	key: string;
	initialTime: number;
	formatType: "full" | "seconds";
}

interface InternalTimer {
	timerState: TimerState;
	interval: NodeJS.Timeout;
	targetMs: number;
	formatType: "full" | "seconds";
}

const TimerContext = createContext<TimerContextType | undefined>(undefined);

interface TimerProviderProps {
	children: ReactNode;
}

export const TimerProvider = ({ children }: TimerProviderProps) => {
	const timersRef = useRef<Map<string, InternalTimer>>(new Map());
	const [, forceUpdate] = useState({});

	useEffect(() => {
		const timers = timersRef.current;
		return () => {
			timers.forEach((entry) => clearInterval(entry.interval));
			timers.clear();
		};
	}, []);

	const createTimer = useCallback(
		({ key, initialTime, formatType }: TimerConfig): TimerState => {
			const existing = timersRef.current.get(key);
			if (existing) {
				return existing.timerState;
			}

			const targetKey = `${key}_targetTime`;
			const savedTarget = localStorage.getItem(targetKey);
			let targetMs: number;

			if (savedTarget) {
				const parsed = parseInt(savedTarget, 10);
				targetMs = !Number.isNaN(parsed)
					? parsed
					: Date.now() + initialTime * 1000;
			} else {
				const savedSeconds = localStorage.getItem(key);
				const seconds = savedSeconds
					? parseInt(savedSeconds, 10)
					: initialTime;
				targetMs = Date.now() + seconds * 1000;
				localStorage.setItem(targetKey, targetMs.toString());
			}

			const currentRemaining = Math.max(
				0,
				Math.ceil((targetMs - Date.now()) / 1000),
			);
			localStorage.setItem(key, currentRemaining.toString());

			const timerState: TimerState = {
				timeLeft: currentRemaining,
				formatTime: () => {
					const secondsRemaining = timerState.timeLeft;
					if (formatType === "seconds") {
						return `${secondsRemaining} s`;
					}
					const hours = Math.floor(secondsRemaining / 3600)
						.toString()
						.padStart(2, "0");
					const minutes = Math.floor((secondsRemaining % 3600) / 60)
						.toString()
						.padStart(2, "0");
					const seconds = (secondsRemaining % 60).toString().padStart(2, "0");
					return `${hours} h : ${minutes} m : ${seconds} s`;
				},
				setTimeLeft: (newTime: number) => {
					const newTarget = Date.now() + newTime * 1000;
					localStorage.setItem(targetKey, newTarget.toString());
					localStorage.setItem(key, newTime.toString());
					timerState.timeLeft = newTime;
					const entry = timersRef.current.get(key);
					if (entry) {
						entry.targetMs = newTarget;
					}
					forceUpdate({});
				},
			};

			const interval = setInterval(() => {
				const entry = timersRef.current.get(key);
				const target = entry?.targetMs ?? targetMs;
				const remaining = Math.max(0, Math.ceil((target - Date.now()) / 1000));

				timerState.timeLeft = remaining;
				localStorage.setItem(key, remaining.toString());

				if (remaining <= 0) {
					localStorage.removeItem(key);
					localStorage.removeItem(targetKey);
					clearInterval(interval);
					timersRef.current.delete(key);
					forceUpdate({});
					return;
				}
				forceUpdate({});
			}, 1000);

			timersRef.current.set(key, {
				timerState,
				interval,
				targetMs,
				formatType,
			});

			return timerState;
		},
		[],
	);

	const resetTimer = useCallback(
		(timerKey: string, initialTime: number) => {
			const targetKey = `${timerKey}_targetTime`;
			if (initialTime <= 0) {
				localStorage.removeItem(timerKey);
				localStorage.removeItem(targetKey);
				const existing = timersRef.current.get(timerKey);
				if (existing) {
					clearInterval(existing.interval);
					timersRef.current.delete(timerKey);
				}
				forceUpdate({});
				return;
			}

			const newTargetMs = Date.now() + initialTime * 1000;
			localStorage.setItem(targetKey, newTargetMs.toString());
			localStorage.setItem(timerKey, initialTime.toString());

			const existing = timersRef.current.get(timerKey);
			if (existing) {
				existing.targetMs = newTargetMs;
				existing.timerState.timeLeft = initialTime;
				forceUpdate({});
			} else {
				createTimer({
					key: timerKey,
					initialTime,
					formatType: timerKey === "fabulousFiveTimer" ? "seconds" : "full",
				});
			}
		},
		[createTimer],
	);

	return (
		<TimerContext.Provider value={{ createTimer, resetTimer }}>
			{children}
		</TimerContext.Provider>
	);
};

export const useTimer = () => {
	const context = useContext(TimerContext);
	if (!context) {
		throw new Error("useTimer must be used within a TimerProvider");
	}
	return context;
};
