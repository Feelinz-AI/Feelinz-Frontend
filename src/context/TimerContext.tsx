import {
	createContext,
	useContext,
	useRef,
	useState,
	useEffect,
	useCallback,
	useMemo,
	ReactNode,
} from "react";

export interface TimerState {
	timeLeft: number;
	formatTime: () => string;
	setTimeLeft: (time: number) => void;
}

export interface TimerConfig {
	key: string;
	initialTime: number;
	formatType: "full" | "seconds";
	onExpire?: () => void;
}

export interface TimerContextType {
	createTimer: (config: TimerConfig) => TimerState;
	resetTimer: (timerKey: string, initialTime: number) => void;
	timerValues: Record<string, number>;
}

interface InternalTimer {
	targetMs: number;
	formatType: "full" | "seconds";
	interval: NodeJS.Timeout;
	onExpire?: () => void;
}

const TimerContext = createContext<TimerContextType | undefined>(undefined);

interface TimerProviderProps {
	children: ReactNode;
}

export const TimerProvider = ({ children }: TimerProviderProps) => {
	const timersRef = useRef<Map<string, InternalTimer>>(new Map());
	const [timerValues, setTimerValues] = useState<Record<string, number>>({});
	const timerValuesRef = useRef(timerValues);
	timerValuesRef.current = timerValues;

	useEffect(() => {
		const timers = timersRef.current;
		return () => {
			timers.forEach((entry) => clearInterval(entry.interval));
			timers.clear();
		};
	}, []);

	const stopTimer = useCallback((key: string) => {
		const existing = timersRef.current.get(key);
		if (existing) {
			clearInterval(existing.interval);
			timersRef.current.delete(key);
		}
	}, []);

	const startInterval = useCallback(
		(
			key: string,
			targetMs: number,
			formatType: "full" | "seconds",
			onExpire?: () => void,
		) => {
			stopTimer(key);

			const interval = setInterval(() => {
				const entry = timersRef.current.get(key);
				if (!entry) return;

				const remaining = Math.max(
					0,
					Math.ceil((entry.targetMs - Date.now()) / 1000),
				);
				localStorage.setItem(key, remaining.toString());

				setTimerValues((prev) => {
					if (prev[key] === remaining) return prev;
					return { ...prev, [key]: remaining };
				});

				if (remaining <= 0) {
					const targetKey = `${key}_targetTime`;
					localStorage.removeItem(key);
					localStorage.removeItem(targetKey);
					clearInterval(entry.interval);
					timersRef.current.delete(key);
					if (entry.onExpire) {
						entry.onExpire();
					}
				}
			}, 1000);

			timersRef.current.set(key, {
				targetMs,
				formatType,
				interval,
				onExpire,
			});
		},
		[stopTimer],
	);

	const createTimer = useCallback(
		({ key, initialTime, formatType, onExpire }: TimerConfig): TimerState => {
			let entry = timersRef.current.get(key);
			const targetKey = `${key}_targetTime`;

			if (!entry) {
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

				startInterval(key, targetMs, formatType, onExpire);
				entry = timersRef.current.get(key);

				if (timerValuesRef.current[key] !== currentRemaining) {
					setTimeout(() => {
						setTimerValues((prev) => {
							if (prev[key] === currentRemaining) return prev;
							return { ...prev, [key]: currentRemaining };
						});
					}, 0);
				}
			} else if (onExpire) {
				entry.onExpire = onExpire;
			}

			const targetMs = entry ? entry.targetMs : Date.now() + initialTime * 1000;
			const remainingFromTarget = Math.max(
				0,
				Math.ceil((targetMs - Date.now()) / 1000),
			);
			const timeLeft =
				timerValues[key] !== undefined ? timerValues[key] : remainingFromTarget;

			const formatTime = () => {
				const secondsRemaining = timeLeft;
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
			};

			const setTimeLeft = (newTime: number) => {
				const newTarget = Date.now() + newTime * 1000;
				localStorage.setItem(targetKey, newTarget.toString());
				localStorage.setItem(key, newTime.toString());
				const currentEntry = timersRef.current.get(key);
				if (currentEntry) {
					currentEntry.targetMs = newTarget;
				}
				setTimerValues((prev) => ({ ...prev, [key]: newTime }));
			};

			return {
				timeLeft,
				formatTime,
				setTimeLeft,
			};
		},
		[startInterval, timerValues],
	);

	const resetTimer = useCallback(
		(timerKey: string, initialTime: number) => {
			const targetKey = `${timerKey}_targetTime`;
			if (initialTime <= 0) {
				localStorage.removeItem(timerKey);
				localStorage.removeItem(targetKey);
				stopTimer(timerKey);
				setTimerValues((prev) => {
					const next = { ...prev };
					delete next[timerKey];
					return next;
				});
				return;
			}

			const newTargetMs = Date.now() + initialTime * 1000;
			localStorage.setItem(targetKey, newTargetMs.toString());
			localStorage.setItem(timerKey, initialTime.toString());

			const formatType = timerKey === "fabulousFiveTimer" ? "seconds" : "full";
			startInterval(timerKey, newTargetMs, formatType);
			setTimerValues((prev) => ({ ...prev, [timerKey]: initialTime }));
		},
		[startInterval, stopTimer],
	);

	const contextValue = useMemo(
		() => ({ createTimer, resetTimer, timerValues }),
		[createTimer, resetTimer, timerValues],
	);

	return (
		<TimerContext.Provider value={contextValue}>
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
