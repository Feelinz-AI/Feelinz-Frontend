import CustomButton from "@/components/reuseables/CustomButton";
import { authRoutes } from "@/constants";
import { useAuth } from "@/context/AuthContext";
import { showToast } from "@/lib/utils";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

function Paywall() {
	const { handleVerificationPayment, user, clearUser } = useAuth();
	const navigate = useNavigate();
	const [isLoading, setIsLoading] = useState(false);
	const user_mail = user?.email || "";

	const handlePayment = async () => {
		if (!user_mail) {
			showToast("info", "Please log in to proceed with payment");
			navigate("/signin");
			return;
		}

		setIsLoading(true);
		const data = {
			email: user_mail,
			amount: 1000,
			slug: "3-months" as SubscriptionSlugType,
		};

		try {
			await handleVerificationPayment(data);
		} catch (error: any) {
			console.log("ERROR", error);
		} finally {
			setIsLoading(false);
		}
	};

	return (
		<div className="flex-column items-center gap-8 md:gap-12 mt-1 md:mt-2">
			<div className="flex-column mt-1 items-center gap-2">
				<h2 className="text-center">Verification Fee</h2>
				<p className="text-base text-center">
					Please note you are next to pay a promo subscription fee of{" "}
					<span className="font-semibold">₦5000</span> for{" "}
					<span className="font-semibold">6 months</span>
				</p>
				<p className="text-center mt-1.5">
					This would instantly earn you a special gift of{" "}
					<span className="font-semibold">₦5,000</span>. So technically you get
					all you paid back. This payment helps us keep out spam, bot and
					low-commitment users, ensuring you get an all-round premium experience
					out of the Feelinz community when you get in.
				</p>
			</div>

			<div className="flex-column gap-3 w-full mt-4">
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
					onClick={async () => {
						clearUser();
						navigate(authRoutes.SIGNUP);
					}}
				/>
			</div>
		</div>
	);
}

export default Paywall;
