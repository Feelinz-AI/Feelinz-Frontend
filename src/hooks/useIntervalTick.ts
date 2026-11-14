import { useEffect, useState } from "react";

interface UseIntervalTickOptions {
	intervalMs?: number;
	enabled?: boolean;
}

export function useIntervalTick({
	intervalMs = 1000,
	enabled = true,
}: UseIntervalTickOptions = {}) {
	const [tick, setTick] = useState(0);

	useEffect(() => {
		if (!enabled) return;

		let intervalId: ReturnType<typeof setInterval> | null = null;

		const start = () => {
			if (intervalId) clearInterval(intervalId);
			intervalId = setInterval(() => {
				setTick((prev) => prev + 1);
			}, intervalMs);
		};

		const stop = () => {
			if (intervalId) {
				clearInterval(intervalId);
				intervalId = null;
			}
		};

		const handleVisibilityChange = () => {
			if (document.visibilityState === "hidden") {
				stop();
			} else {
				setTick((prev) => prev + 1);
				start();
			}
		};

		if (
			typeof document === "undefined" ||
			document.visibilityState !== "hidden"
		) {
			start();
		}

		if (typeof document !== "undefined") {
			document.addEventListener("visibilitychange", handleVisibilityChange);
		}

		return () => {
			stop();
			if (typeof document !== "undefined") {
				document.removeEventListener(
					"visibilitychange",
					handleVisibilityChange,
				);
			}
		};
	}, [intervalMs, enabled]);

	return tick;
}

export default useIntervalTick;

