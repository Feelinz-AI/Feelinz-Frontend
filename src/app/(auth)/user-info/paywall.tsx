import FallbackLoader from "@/components/fallback/FallbackLoader";
import CustomButton from "@/components/reuseables/CustomButton";
import { routes } from "@/constants";
import { useAuth } from "@/context/AuthContext";
import { showToast } from "@/lib/utils";
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

function Paywall() {
	const { handleVerificationPayment, user } = useAuth();
	const navigate = useNavigate();
	const [isLoading, setIsLoading] = useState(false);
	const [isCheckingPaymentStatus, setIsCheckingPaymentStatus] = useState(true);

	const { pathname } = useLocation();
	const isCallback =
		pathname === "/payment/success" || pathname === "/payment/failed";
	const isPaymentSuccess = pathname === "/payment/success";
	const isPaymentFailed = pathname === "/payment/failed";

	const tempMail = sessionStorage.getItem("feelingz-tempEmail");
	const parsedTempEmail = tempMail ? JSON.parse(tempMail) : "";
	const user_mail = user?.email || parsedTempEmail;

	useEffect(() => {
		// Handle callback logic
		if (isCallback) {
			const checkPaymentStatus = async () => {
				console.log("CHECK PAYMENT STATUS RUNNING");
				try {
					if (isPaymentSuccess) {
						console.log("CHECK PAYMENT STATUS SUCCESS");
						// Verify payment status with user data
						if (user?.paid === true) {
							showToast("success", "Payment successful");
							navigate("/", { replace: true });
						} else {
							showToast("info", "Payment failed, please try again");
							// navigate(routes.VERIFY_PAYMENT, { replace: true });
						}
					} else if (isPaymentFailed) {
						// navigate(routes.VERIFY_PAYMENT, { replace: true });
					}
				} catch (error) {
					console.error("Error processing payment callback:", error);
					showToast("error", "An error occurred while processing payment");
					// navigate(routes.VERIFY_PAYMENT, { replace: true });
				} finally {
					setIsCheckingPaymentStatus(false);
				}
			};
			checkPaymentStatus();
		} else {
			setIsCheckingPaymentStatus(false);
		}
	}, [pathname, isPaymentSuccess, isPaymentFailed, user, navigate]);

	const handlePayment = async () => {
		if (!user_mail) {
			showToast("info", "Please log in to proceed with payment");
			navigate("/signin");
			return;
		}

		setIsLoading(true);

		try {
			await handleVerificationPayment(user_mail, 1000);
		} catch (error: any) {
			console.log("ERROR", error);
		} finally {
			setIsLoading(false);
		}
	};

	if (isCheckingPaymentStatus) {
		return <FallbackLoader loading />;
	}

	return (
		<div className="flex-column items-center gap-8 md:gap-12 mt-1 md:mt-2">
			<div className="flex-column mt-1 items-center gap-2">
				<h2 className="text-center">Verification Fee</h2>
				<p className="text-base text-center">
					A fee of <span className="font-semibold"> ₦1000 </span> is required to
					verify this account
				</p>
				<p className="text-center mt-1.5">
					Please note that this will be fully refunded in 30 days, through our
					partners. This payment only serves as deterrent against spam, bot and
					low commitment users, enhancing community safety
				</p>
			</div>

			<div className="flex-column gap-3 w-full">
				<CustomButton
					title="Proceed to payment"
					isLoading={isLoading}
					disabled={isLoading}
					className="w-full"
					onClick={handlePayment}
				/>
				<CustomButton
					title="Back to Login"
					variant={"outline"}
					disabled={isLoading}
					className="w-full"
					onClick={() => navigate(routes.LOGIN)}
				/>
			</div>
		</div>
	);
}

export default Paywall;
