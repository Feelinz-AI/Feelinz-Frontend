import { useLayoutEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { showToast } from "@/lib/utils";
import { useAuth } from "@/context/AuthContext";
import FallbackLoader from "@/components/fallback/FallbackLoader";

const withPaymentCallback = <P extends object>(
	WrappedComponent: React.ComponentType<P>
) => {
	const ProtectedComponent: React.FC<P> = (props) => {
		const { user } = useAuth();
		const { pathname } = useLocation();
		const navigate = useNavigate();
		const [isCheckingPaymentStatus, setIsCheckingPaymentStatus] =
			useState(true);
		// const [openModal, setOpenModal] = useState(false);

		const { isCallback, isPaymentFailed, isPaymentSuccess } = useMemo(() => {
			return {
				isCallback:
					pathname === "/payment/success" || pathname === "/payment/failed",
				isPaymentSuccess: pathname === "/payment/success",
				isPaymentFailed: pathname === "/payment/failed",
			};
		}, [pathname]);

		useLayoutEffect(() => {
			if (isCallback) {
				const checkPaymentStatus = async () => {
					try {
						if (isPaymentSuccess) {
							// Verify payment status with user data - if (user?.paid === true) {
							showToast("success", "Payment successful");
							navigate("/", { replace: true });
						} else if (isPaymentFailed) {
							showToast("info", "Payment failed, please try again");
						}
					} catch (error) {
						console.error("Error processing payment callback:", error);
						showToast("error", "An error occurred while processing payment");
					} finally {
						setIsCheckingPaymentStatus(false);
					}
				};
				checkPaymentStatus();
			} else {
				setIsCheckingPaymentStatus(false);
			}
		}, [pathname, isPaymentSuccess, isPaymentFailed, user, navigate]);

		if (isCheckingPaymentStatus) {
			return <FallbackLoader />;
		}

		return (
			<>
				{/* {openModal && (
					<Modal showCloseIcon={false} openModal={openModal}></Modal>
				)} */}
				<WrappedComponent {...props} />
			</>
		);
	};

	return ProtectedComponent;
};

export default withPaymentCallback;
