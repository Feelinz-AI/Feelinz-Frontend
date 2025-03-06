import { useEffect, useRef, useState } from "react";

function useTimer() {
	const [isRunning, setIsRunning] = useState(false);
	const [elaspsedTime, setElapsedTime] = useState(0); //milliseconds
	const intervalRef = useRef<any>(null);
	const startTimeRef = useRef(0); //milliseconds

	useEffect(() => {
		if (isRunning) {
			intervalRef.current = setInterval(() => {
				setElapsedTime(Date.now() - startTimeRef.current);
			}, 10);
		}

		return () => {
			clearTimeout(intervalRef.current);
		};
	}, [isRunning]);

	const start = () => {
		setIsRunning(true);
		startTimeRef.current = Date.now() - elaspsedTime;
	};

	const stop = () => {
		setIsRunning(false);
	};

	const reset = () => {
		setElapsedTime(0);
		setIsRunning(false);
	};

	const formatTime = () => {
		let hours = Math.floor(elaspsedTime / (1000 * 60 * 60)).toString();
		let minutes = Math.floor((elaspsedTime / (1000 * 60)) % 60).toString();
		let seconds = Math.floor((elaspsedTime / 1000) % 60).toString();
		// let milliseconds = Math.floor((elaspsedTime % 1000) / 10);

		hours = hours.padStart(2, "0");
		minutes = minutes.padStart(2, "0");
		seconds = minutes.padStart(2, "0");

		return `${hours} h : ${minutes} m : ${seconds} s`;
	};

	return { isRunning, elaspsedTime, start, stop, reset, formatTime };
}

export default useTimer;
