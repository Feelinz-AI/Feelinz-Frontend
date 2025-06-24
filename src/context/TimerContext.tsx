import { createContext, useContext, useRef, useState, ReactNode } from "react";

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

const TimerContext = createContext<TimerContextType | undefined>(undefined);

interface TimerProviderProps {
	children: ReactNode;
}

export const TimerProvider = ({ children }: TimerProviderProps) => {
	const timersRef = useRef<Map<string, TimerState>>(new Map());
	const [, forceUpdate] = useState({}); // Force re-render when timers update

	const createTimer = ({
		key,
		initialTime,
		formatType,
	}: TimerConfig): TimerState => {
		// Return existing timer if it exists
		const existingTimer = timersRef.current.get(key);
		if (existingTimer) {
			return existingTimer;
		}

		let timeLeft = localStorage.getItem(key)
			? parseInt(localStorage.getItem(key)!, 10)
			: initialTime;

		const timerState: TimerState = {
			timeLeft,
			formatTime: () => {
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
			},
			setTimeLeft: (newTime: number) => {
				timeLeft = newTime;
				localStorage.setItem(key, newTime.toString());
				timersRef.current.set(key, { ...timerState, timeLeft: newTime });
				forceUpdate({}); // Trigger re-render
			},
		};

		timersRef.current.set(key, timerState);

		// Start countdown immediately
		const interval = setInterval(() => {
			if (timeLeft <= 0) {
				localStorage.removeItem(key);
				clearInterval(interval);
				timersRef.current.delete(key);
				forceUpdate({});
				return;
			}
			timeLeft -= 1;
			localStorage.setItem(key, timeLeft.toString());
			timerState.timeLeft = timeLeft;
			forceUpdate({}); // Trigger UI update
		}, 1000);

		return timerState;
	};

	const resetTimer = (timerKey: string, initialTime: number) => {
		const timer = timersRef.current.get(timerKey);
		if (timer) {
			timer.setTimeLeft(initialTime);
		} else {
			createTimer({
				key: timerKey,
				initialTime,
				formatType: timerKey === "fabulousFiveTimer" ? "seconds" : "full",
			});
		}
	};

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
