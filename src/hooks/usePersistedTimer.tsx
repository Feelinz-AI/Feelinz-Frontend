import { useEffect, useState } from "react";

export const usePersistedTimer = (
	initialTime: number,
	key: string,
	onZero: () => void
) => {
	const [timeLeft, setTimeLeft] = useState(() => {
		if (key === "fabulousFiveTimer") {
			return initialTime;
		}
		const saved = localStorage.getItem(key);
		return saved ? parseInt(saved, 10) : initialTime;
	});

	useEffect(() => {
		if (timeLeft <= 0) {
			onZero();
			return;
		}

		const timer = setInterval(() => {
			setTimeLeft((prev) => {
				const newTime = prev - 1;
				localStorage.setItem(key, newTime.toString());
				if (newTime <= 0) {
					onZero();
				}
				return newTime;
			});
		}, 1000);

		return () => clearInterval(timer);
	}, [timeLeft, key, onZero]);

	// Format time as HH:MM:SS
	const formatTime = () => {
		if (key === "fabulousFiveTimer") {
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
