import CustomButton from "@/components/reuseables/CustomButton";
import { useNavigate } from "react-router-dom";

function Paywall() {
	const navigate = useNavigate();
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

			<CustomButton
				title="Proceed to payment"
				className="w-full"
				onClick={() => navigate("/signin")}
			/>
		</div>
	);
}

export default Paywall;
