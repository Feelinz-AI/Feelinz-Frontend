export interface RiskStyle {
	className: string;
	bg?: string;
	color?: string;
	background?: string;
	border?: string;
	fullStyle?: string;
	formattedScore?: string;
}

export const riskStyle = (score?: number, showSign = false): RiskStyle => {
	const base: RiskStyle = {
		className:
			"inline-flex items-center justify-center font-semibold text-xs px-2.5 py-0.5 rounded-full min-w-7 h-7",
	};

	if (score === undefined) return base;

	if (score >= 60) {
		return {
			...base,
			bg: "bg-error-bg text-error",
			color: "#9B1F21",
			background: "bg-error-bg",
			border: "border-error/30",
			fullStyle: `bg-error-bg text-error border-error/30 ${base.className}`,
			formattedScore: `${showSign ? "+" : ""}${score}`,
		};
	}
	if (score >= 30) {
		return {
			...base,
			bg: "bg-warning-bg text-warning",
			color: "#CC5500",
			background: "bg-warning-bg",
			border: "border-warning/30",
			fullStyle: `bg-warning-bg text-warning border-warning/30 ${base.className}`,
			formattedScore: `${showSign ? "+" : ""}${score}`,
		};
	}
	return {
		...base,
		bg: "bg-success-bg text-success",
		color: "#236F21",
		border: "border-success/30",
		fullStyle: `bg-success-bg text-success border-success/30 ${base.className}`,
		formattedScore: `${showSign ? "-" : ""}${score}`,
	};
};
