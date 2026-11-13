import { Component, type ErrorInfo, type ReactNode } from "react";
import { AlertTriangle } from "lucide-react";
import CustomButton from "@/components/reuseables/CustomButton";

interface ErrorBoundaryProps {
	children: ReactNode;
	fallback?: ReactNode;
	resetKeys?: unknown[];
	onReset?: () => void;
	fullScreen?: boolean;
}

interface ErrorBoundaryState {
	hasError: boolean;
	error: Error | null;
}

function keysChanged(a: unknown[] = [], b: unknown[] = []): boolean {
	if (a.length !== b.length) return true;
	return a.some((item, index) => !Object.is(item, b[index]));
}

export class ErrorBoundary extends Component<
	ErrorBoundaryProps,
	ErrorBoundaryState
> {
	state: ErrorBoundaryState = {
		hasError: false,
		error: null,
	};

	static getDerivedStateFromError(error: Error): ErrorBoundaryState {
		return { hasError: true, error };
	}

	componentDidCatch(error: Error, errorInfo: ErrorInfo) {
		console.error("Uncaught render error:", error, errorInfo);
	}

	componentDidUpdate(prevProps: ErrorBoundaryProps) {
		if (
			this.state.hasError &&
			keysChanged(prevProps.resetKeys, this.props.resetKeys)
		) {
			this.reset();
		}
	}

	reset = () => {
		this.props.onReset?.();
		this.setState({ hasError: false, error: null });
	};

	handleReload = () => {
		window.location.assign("/");
	};

	render() {
		if (!this.state.hasError) {
			return this.props.children;
		}

		if (this.props.fallback) {
			return this.props.fallback;
		}

		const containerClass = this.props.fullScreen
			? "min-h-screen w-full flex-column items-center justify-center bg-background px-6 py-12"
			: "w-full min-h-[50vh] flex-column items-center justify-center px-6 py-12";

		return (
			<div role="alert" className={containerClass}>
				<div className="flex-column items-center text-center max-w-md gap-4">
					<div className="size-12 rounded-full bg-muted flex items-center justify-center text-foreground">
						<AlertTriangle className="size-6" />
					</div>

					<div className="flex-column gap-1.5">
						<h2 className="text-lg font-semibold text-foreground">
							Something went wrong
						</h2>
						<p className="text-sm text-grey">
							An unexpected error occurred while rendering this view. Please try
							again or return home.
						</p>
					</div>

					<div className="row-flex gap-3 pt-2">
						<CustomButton title="Try again" onClick={this.reset} />
						<CustomButton
							title="Go home"
							variant="outline"
							onClick={this.handleReload}
						/>
					</div>
				</div>
			</div>
		);
	}
}

export default ErrorBoundary;
