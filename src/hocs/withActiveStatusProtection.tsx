import { useMemo } from "react";
import { useAuth } from "@/context/AuthContext";
import { Modal } from "@/components/ui/components/Modal";
import { useNavigate } from "react-router-dom";
import FallbackLoader from "@/components/fallback/FallbackLoader";
import InfoModal from "@/app/_components/info-modal";

// Messages for different statuses
const statusMessages: Record<string, JSX.Element> = {
	banned: (
		<>
			<span className="block">
				We are sorry, you currently can't access this section of the app, as
				your account is currently being reviewed.
			</span>
			<br />
			<span className="block">
				You will have received an email with details on why we do this it order
				to keep the Feelinz community safe from fake accounts, bots and indecent
				users. The process will be completed within 12 hours, and until then you
				can't match or chat with other users and vice versa.
			</span>
			<br />
			<span className="block">
				If you think this is an error or is taking longer than 12 hours, we
				apologize and appeal that you send us an email to hello@feelinz.ai so we
				will look into your concern immediately.
			</span>
		</>
	),
	inactive: (
		<>
			<span className="block">
				We are sorry, you currently can't access this section of the app, as
				your account is currently being reviewed.
			</span>
			<br />
			<span className="block">
				You will have received an email with details on why we do this it order
				to keep the Feelinz community safe from fake accounts, bots and indecent
				users. The process will be completed within 12 hours, and until then you
				can't match or chat with other users and vice versa.
			</span>
			<br />
			<span className="block">
				If you think this is an error or is taking longer than 12 hours, we
				apologize and appeal that you send us an email to hello@feelinz.ai so we
				will look into your concern immediately.
			</span>
		</>
	),
	default: (
		<>
			<span className="block">
				We are sorry, you currently can't access this section of the app, as
				your account is currently being reviewed.
			</span>
			<br />
			<span className="block">
				You will have received an email with details on why we do this it order
				to keep the Feelinz community safe from fake accounts, bots and indecent
				users. The process will be completed within 12 hours, and until then you
				can't match or chat with other users and vice versa.
			</span>
			<br />
			<span className="block">
				If you think this is an error or is taking longer than 12 hours, we
				apologize and appeal that you send us an email to hello@feelinz.ai so we
				will look into your concern immediately.
			</span>
		</>
	),
};

const withActiveStatusProtection = <P extends object>(
	WrappedComponent: React.ComponentType<P>,
) => {
	const ProtectedComponent = (props: P) => {
		const { user, isCheckingAuth } = useAuth();
		const navigate = useNavigate();

		const normalizedStatus = useMemo(
			() => (user?.status || "inactive").toLowerCase(),
			[user?.status],
		);
		const isActive = normalizedStatus === "active";

		const description = useMemo(() => {
			return statusMessages[normalizedStatus] || statusMessages.default;
		}, [normalizedStatus]);

		if (user === undefined || isCheckingAuth) {
			return (
				<div className="loader-full">
					<FallbackLoader />
				</div>
			);
		}

		if (!isActive) {
			return (
				<div className="relative min-h-[50vh] w-full flex items-center justify-center">
					<Modal openModal={true}>
						<InfoModal
							description={description}
							action={() => navigate("/explore", { replace: true })}
							actionText="Ok"
						/>
					</Modal>
				</div>
			);
		}

		return <WrappedComponent {...props} />;
	};

	// Set display name for debugging
	ProtectedComponent.displayName = `WithActiveUserProtection(${
		WrappedComponent.displayName || WrappedComponent.name || "Component"
	})`;

	return ProtectedComponent;
};

export default withActiveStatusProtection;
