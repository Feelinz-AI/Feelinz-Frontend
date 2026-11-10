// DEV/TESTING: 3 mins cadence in seconds (revert to 24 * 60 * 60 for production)
export const SESSION_CADENCE_SECONDS = 3 * 60; // 3 mins
// Cadence in milliseconds
export const SESSION_CADENCE_MS = SESSION_CADENCE_SECONDS * 1000; // 3 mins

export const DEFAULT_DISCOVERY_SESSION = 30; // 30 secs

export const timeStringToSeconds = (timeString?: string | null): number => {
	if (!timeString) return 0;
	const parts = timeString.split(":").map(Number);
	if (parts.length === 3) {
		return parts[0] * 3600 + parts[1] * 60 + parts[2];
	}
	if (parts.length === 2) {
		return parts[0] * 60 + parts[1];
	}
	return 0;
};

export const getDiscoverySessionRemainingSeconds = (): number => {
	if (typeof window === "undefined") return 0;

	const targetStr = localStorage.getItem("nextSessionTimer_targetTime");
	const endedAtStr = localStorage.getItem("discovery_session_ended_at");

	let targetMs: number | null = null;
	if (targetStr) {
		const parsed = parseInt(targetStr, 10);
		if (!Number.isNaN(parsed)) {
			targetMs = parsed;
		}
	} else if (endedAtStr) {
		const endedAt = parseInt(endedAtStr, 10);
		if (!Number.isNaN(endedAt)) {
			targetMs = endedAt + SESSION_CADENCE_MS;
		}
	}

	if (!targetMs) return 0;
	const remainingMs = targetMs - Date.now();
	const remaining = Math.max(0, Math.ceil(remainingMs / 1000));

	// DEV/TESTING: If remaining in localStorage exceeds cadence (e.g. 50h), clamp to SESSION_CADENCE_SECONDS
	if (remaining > SESSION_CADENCE_SECONDS) {
		const clampedTarget = Date.now() + SESSION_CADENCE_MS;
		localStorage.setItem(
			"nextSessionTimer_targetTime",
			clampedTarget.toString(),
		);
		localStorage.setItem(
			"nextSessionTimer",
			SESSION_CADENCE_SECONDS.toString(),
		);
		return SESSION_CADENCE_SECONDS;
	}

	return remaining;
};

export const markDiscoverySessionEnded = (endedAtMs: number = Date.now()) => {
	if (typeof window === "undefined") return;
	const targetMs = endedAtMs + SESSION_CADENCE_MS;
	const remaining = Math.max(0, Math.ceil((targetMs - Date.now()) / 1000));

	localStorage.setItem("discovery_session_ended_at", endedAtMs.toString());
	localStorage.setItem("nextSessionTimer_targetTime", targetMs.toString());
	localStorage.setItem("nextSessionTimer", remaining.toString());
	localStorage.setItem(
		"currentSessionState",
		remaining > 0 ? "expired" : "ready",
	);
	localStorage.removeItem("fabulousFiveTimer");
	localStorage.removeItem("fabulousFiveTimer_targetTime");
};

export const clearDiscoverySession = () => {
	if (typeof window === "undefined") return;
	localStorage.removeItem("discovery_session_ended_at");
	localStorage.removeItem("nextSessionTimer");
	localStorage.removeItem("nextSessionTimer_targetTime");
	localStorage.removeItem("fabulousFiveTimer");
	localStorage.removeItem("fabulousFiveTimer_targetTime");
	localStorage.setItem("currentSessionState", "ready");
};
