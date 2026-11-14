import { cn } from "@/lib/utils";
import { useAuth } from "@/context/AuthContext";
import {
	InputOTP,
	InputOTPGroup,
	InputOTPSeparator,
	InputOTPSlot,
} from "@/components/ui/input-otp";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import CustomButton from "@/components/reuseables/CustomButton";
import useUser from "@/hooks/useUser";

const OTP_LENGTH = 6;
const COUNTDOWN_DURATION = 180;

function VerifyOTP() {
	const { handleVerifyOtp, handleResendOtp, isLoadingAuth } = useAuth();
	const { userInfo } = useUser();
	const [otpValue, setOtpValue] = useState("");
	const [error, setError] = useState<string | null>(null);
	const [isResending, setIsResending] = useState(false);

	const navigate = useNavigate();
	const { state } = useLocation();

	const pendingVerification = useMemo(() => {
		if (typeof window === "undefined") return null;
		try {
			const saved = sessionStorage.getItem("pending_verification");
			return saved ? JSON.parse(saved) : null;
		} catch {
			return null;
		}
	}, []);

	const userEmail =
		state?.email ?? userInfo?.email ?? pendingVerification?.email ?? "";
	const userId =
		state?.userId ?? userInfo?.id ?? pendingVerification?.userId ?? "";

	const abortControllerRef = useRef<AbortController | null>(null);
	const hasAutoSentRef = useRef(false);

	const [countdown, setCountdown] = useState<number>(() => {
		if (typeof window !== "undefined") {
			const storedExpiry = sessionStorage.getItem("otp_timer_expiry");
			if (storedExpiry) {
				const remaining = Math.round(
					(Number(storedExpiry) - Date.now()) / 1000,
				);
				if (remaining > 0) return remaining;
			}
			const newExpiry = Date.now() + COUNTDOWN_DURATION * 1000;
			sessionStorage.setItem("otp_timer_expiry", String(newExpiry));
		}
		return COUNTDOWN_DURATION;
	});

	useEffect(() => {
		if (!userEmail && !userId) {
			navigate("/signup", { replace: true });
		}
	}, [userEmail, userId, navigate]);

	useEffect(() => {
		const needsOtp = pendingVerification
			? Boolean(pendingVerification.needsOtp)
			: Boolean(state?.fromLogin);
		if (!needsOtp || !userEmail || !userId || hasAutoSentRef.current) return;

		hasAutoSentRef.current = true;
		const controller = new AbortController();
		abortControllerRef.current = controller;

		const sendInitialOtp = async () => {
			setIsResending(true);
			setError(null);
			try {
				await handleResendOtp(userEmail, userId, {
					signal: controller.signal,
				});
				const newExpiry = Date.now() + COUNTDOWN_DURATION * 1000;
				if (typeof window !== "undefined") {
					sessionStorage.setItem("otp_timer_expiry", String(newExpiry));
					sessionStorage.setItem(
						"pending_verification",
						JSON.stringify({ email: userEmail, userId }),
					);
				}
				setCountdown(COUNTDOWN_DURATION);
			} catch (err: unknown) {
				const errorObj = err as { name?: string; message?: string };
				if (
					errorObj?.name === "AbortError" ||
					errorObj?.name === "CanceledError"
				) {
					return;
				}
				setError(errorObj?.message || "Failed to send OTP. Please try again.");
			} finally {
				setIsResending(false);
			}
		};

		sendInitialOtp();

		return () => {
			controller.abort();
			hasAutoSentRef.current = false;
		};
	}, [
		handleResendOtp,
		pendingVerification,
		state?.fromLogin,
		userEmail,
		userId,
	]);

	useEffect(() => {
		if (countdown <= 0) {
			if (typeof window !== "undefined") {
				sessionStorage.removeItem("otp_timer_expiry");
			}
			return;
		}

		const timer = setInterval(() => {
			setCountdown((prev) => {
				if (prev <= 1) {
					if (typeof window !== "undefined") {
						sessionStorage.removeItem("otp_timer_expiry");
					}
					return 0;
				}
				return prev - 1;
			});
		}, 1000);

		return () => clearInterval(timer);
	}, [countdown]);

	const handleVerifySubmit = useCallback(async () => {
		if (!userEmail || otpValue.length !== OTP_LENGTH) return;

		try {
			setError(null);
			await handleVerifyOtp(userId, Number(otpValue));
		} catch {
			setError("Invalid OTP code. Please try again.");
		}
	}, [handleVerifyOtp, otpValue, userEmail, userId]);

	useEffect(() => {
		if (otpValue?.length === OTP_LENGTH && userEmail && userId) {
			handleVerifySubmit();
		}
	}, [otpValue?.length, userEmail, userId, handleVerifySubmit]);

	const handleResend = useCallback(async () => {
		if (isResending || !userEmail || countdown > 0) return;

		abortControllerRef.current = new AbortController();

		setIsResending(true);
		setError(null);
		setOtpValue("");

		try {
			await handleResendOtp(userEmail, userId, {
				signal: abortControllerRef.current.signal,
			});
			const newExpiry = Date.now() + COUNTDOWN_DURATION * 1000;
			if (typeof window !== "undefined") {
				sessionStorage.setItem("otp_timer_expiry", String(newExpiry));
			}
			setCountdown(COUNTDOWN_DURATION);
		} catch (err: unknown) {
			const errorObj = err as { name?: string; message?: string };
			if (
				errorObj?.name === "AbortError" ||
				errorObj?.name === "CanceledError"
			) {
				return;
			}
			const message =
				errorObj?.message || "Failed to resend OTP. Please try again.";
			setError(message);
		} finally {
			setIsResending(false);
		}
	}, [handleResendOtp, isResending, userEmail, userId, countdown]);

	useEffect(() => {
		return () => {
			if (abortControllerRef.current) {
				abortControllerRef.current.abort();
				abortControllerRef.current = null;
			}
		};
	}, []);

	const isCountdownActive = countdown > 0;
	const formattedTime = `${Math.floor(countdown / 60)
		.toString()
		.padStart(2, "0")}:${(countdown % 60).toString().padStart(2, "0")}`;

	const isSubmitDisabled = isLoadingAuth || otpValue.length !== OTP_LENGTH;
	const isResendDisabled =
		isResending || isCountdownActive || !userEmail || !userId;

	return (
		<>
			<div className="flex-column items-center gap-0.5 mt-6 ">
				<h3 className="text-2xl font-semibold text-center">Enter OTP</h3>
				<p className="tracking-tighter text-center text-foreground-100 font-light">
					We have sent an OTP to your{" "}
					{userEmail ? (
						<span className="text-foreground-variant inline-block font-medium">
							{userEmail}
						</span>
					) : (
						<span className="">email address</span>
					)}
				</p>
			</div>

			<div className="py-3">
				<div className="flex-column gap-3">
					<InputOTP
						maxLength={6}
						value={otpValue}
						onChange={(value) => {
							setOtpValue(value);
							if (error) setError(null);
						}}
					>
						<InputOTPGroup className="shad-otp">
							<InputOTPSlot
								className={cn(error && "border-red-400 border-2 ring-0")}
								index={0}
							/>
							<InputOTPSeparator className="hidden min-[400px]:block" />
							<InputOTPSlot
								className={cn(error && "border-red-400 border-2 ring-0")}
								index={1}
							/>
							<InputOTPSeparator className="hidden min-[400px]:block" />
							<InputOTPSlot
								className={cn(error && "border-red-400 border-2 ring-0")}
								index={2}
							/>
							<InputOTPSeparator className="hidden min-[400px]:block" />
							<InputOTPSlot
								className={cn(error && "border-red-400 border-2 ring-0")}
								index={3}
							/>
							<InputOTPSeparator className="hidden min-[400px]:block" />
							<InputOTPSlot
								className={cn(error && "border-red-400 border-2 ring-0")}
								index={4}
							/>
							<InputOTPSeparator className="hidden min-[400px]:block" />
							<InputOTPSlot
								className={cn(error && "border-red-400 border-2 ring-0")}
								index={5}
							/>
						</InputOTPGroup>
					</InputOTP>

					{error && (
						<p className="font-semibold tracking-wide text-xs text-red-500">
							Incorrect OTP code
						</p>
					)}
				</div>
			</div>

			<div className="flex-column gap-2 w-11/12">
				<p className="italic text-xs font-light text-center">
					Please note that sometimes the otp email can end up in your spam.{" "}
				</p>

				<CustomButton
					type="submit"
					title={isLoadingAuth ? "Verifying..." : "Verify"}
					className={cn("mt-auto w-full")}
					disabled={isSubmitDisabled}
					onClick={handleVerifySubmit}
					isLoading={isLoadingAuth}
				/>

				<div className="tracking-tight text-xs text-center leading-4 text-foreground-100">
					Didn't receive the code?{" "}
					<span className="">
						{!isCountdownActive ? (
							<button
								type="button"
								className="font-semibold cursor-pointer hover:underline disabled:cursor-not-allowed disabled:opacity-50"
								onClick={handleResend}
								disabled={isResendDisabled}
							>
								{isResending ? "Resending..." : "Resend code"}
							</button>
						) : (
							<span className="leading-5 text-foreground-100 font-semibold tracking-tight">
								Resend code in:{" "}
								<span className="inline-flex font-semibold tracking-tight">
									{formattedTime}
								</span>
							</span>
						)}
					</span>
				</div>
			</div>

			<div className="flex-column gap-3 mt-4">
				<CustomButton
					type="button"
					title="Back to Login"
					variant="outline"
					className="w-full"
					onClick={() => navigate("/signin")}
				/>
			</div>
		</>
	);
}

export default VerifyOTP;
