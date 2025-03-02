import { cn } from "@/lib/utils";
import { useAuth } from "@/context/AuthContext";
import {
	InputOTP,
	InputOTPGroup,
	InputOTPSeparator,
	InputOTPSlot,
} from "@/components/ui/input-otp";
import { useCallback, useEffect, useState } from "react";
import CustomButton from "@/components/reuseables/CustomButton";

function VerifyOTP() {
	const { handleVerifyOtp, handleResendOtp, isLoadingAuth, user } = useAuth();
	const [otpValue, setOtpValue] = useState("");
	const [error, setError] = useState<string | null>(null);
	const [otpState, setOtpState] = useState({
		countdown: 180,
		isResending: false,
		isCountdownActive: false,
	});

	useEffect(() => {
		const sendInitialOtp = async () => {
			try {
				await handleResendOtp(user?.email || "");
				setOtpState((prev) => ({
					...prev,
					countdown: 180,
					isCountdownActive: true,
				}));
			} catch (e) {
				setError("Failed to send verification code. Please try again.");
			}
		};

		sendInitialOtp();
	}, [handleResendOtp, user?.email]);

	useEffect(() => {
		let interval: NodeJS.Timeout;

		if (otpState.isCountdownActive && otpState.countdown > 0) {
			interval = setInterval(() => {
				setOtpState((prev) => ({
					...prev,
					countdown: prev.countdown - 1,
					isCountdownActive: prev.countdown > 1,
				}));
			}, 1000);
		}

		return () => clearInterval(interval);
	}, [otpState.isCountdownActive, otpState.countdown]);

	const handleVerifySubmit = useCallback(async () => {
		if (!user?.email) return;
		setError(null);

		try {
			await handleVerifyOtp(Number(otpValue), user.email);
		} catch (e) {
			setError("Invalid verification code. Please try again.");
		}
	}, [handleVerifyOtp, otpValue, user?.email]);

	const handleResend = useCallback(async () => {
		if (otpState.isResending || !user?.email) return;
		setError(null);

		setOtpState((prev) => ({ ...prev, isResending: true }));
		try {
			await handleResendOtp(user.email);
			setOtpState({
				countdown: 180,
				isResending: false,
				isCountdownActive: true,
			});
		} catch (e) {
			setError("Failed to resend verification code. Please try again.");
			setOtpState((prev) => ({ ...prev, isResending: false }));
		}
	}, [handleResendOtp, otpState.isResending, user?.email]);

	return (
		<>
			<div className="flex-column items-center gap-0.5">
				<h3 className="text-2xl  text-center">Enter OTP</h3>
				<p className="tracking-tighter text-foreground-100 font-light">
					We have sent a OTP to your{" "}
					{user?.email ? (
						<span className="text-foreground-variant inline-block font-medium"></span>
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
						onChange={(value) => setOtpValue(value)}
					>
						<InputOTPGroup className="shad-otp">
							<InputOTPSlot
								className={cn(error && "border-red-400 border-2 ring-0")}
								index={0}
							/>
							<InputOTPSeparator />
							<InputOTPSlot
								className={cn(error && "border-red-400 border-2 ring-0")}
								index={1}
							/>
							<InputOTPSeparator />
							<InputOTPSlot
								className={cn(error && "border-red-400 border-2 ring-0")}
								index={2}
							/>
							<InputOTPSeparator />
							<InputOTPSlot
								className={cn(error && "border-red-400 border-2 ring-0")}
								index={4}
							/>
							<InputOTPSeparator />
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

			<div className="flex-column gap-2 w-full">
				<CustomButton
					type="submit"
					title={isLoadingAuth ? "Verifing..." : "Verify"}
					className={cn("mt-auto w-full")}
					disabled={isLoadingAuth || otpValue.length !== 6}
					onClick={handleVerifySubmit}
					isLoading={isLoadingAuth}
				/>

				<div className="tracking-tight text-xs text-center leading-4 text-foreground-100">
					Didn't receive the code?{" "}
					<span className="">
						{!otpState.isCountdownActive ? (
							<span
								className="font-semibold cursor-pointer"
								onClick={handleResend}
							>
								{otpState.isResending ? "Resending..." : "Resend code"}
							</span>
						) : (
							<span className="leading-5 text-foreground-100 font-semibold tracking-tight">
								Resend code in:{" "}
								<span className="inline-flex font-semibold tracking-tight">
									{Math.floor(otpState.countdown / 60)
										.toString()
										.padStart(2, "0")}
									:{(otpState.countdown % 60).toString().padStart(2, "0")}
								</span>
							</span>
						)}
					</span>
				</div>
			</div>
		</>
	);
}

export default VerifyOTP;
