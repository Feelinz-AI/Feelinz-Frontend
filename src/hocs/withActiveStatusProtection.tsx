import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { Modal } from "@/components/ui/components/Modal";
import { useNavigate } from "react-router-dom";
import { useGetUserProfile } from "@/server/actions/profile/useProfile";
import FallbackLoader from "@/components/fallback/FallbackLoader";
import InfoModal from "@/app/_components/info-modal";

// Messages for different statuses
const statusMessages: Record<string, JSX.Element> = {
	banned: (
		<>
			<span> Feelinz account has been suspended.</span>
			<span className="block">
				A review is ongoing and would be completed within the 12 hours. Kindly
				check your inbox for details. Thanks.
			</span>
		</>
	),
	inactive: (
		<>
			<span>
				We are sorry, you currently can't access this section of the app as your
				Feelinz account has been suspended.
			</span>
			<span className="block">
				A review is ongoing and would be completed within the 12 hours. Kindly
				check your inbox for details. Thanks.
			</span>
		</>
	),
	default: (
		<>
			<span>
				We are sorry, you currently can't access this section of the app as your
				Feelinz account has been suspended.
			</span>
			<span className="block">
				A review is ongoing and would be completed within the 12 hours. Kindly
				check your inbox for details. Thanks.
			</span>
		</>
	),
};

const withActiveStatusProtection = <P extends object>(
	WrappedComponent: React.ComponentType<P>
) => {
	const ProtectedComponent = (props: P) => {
		const { user } = useAuth();
		const { data: userInfo, isLoading } = useGetUserProfile();
		const [openModal, setOpenModal] = useState(false);
		const navigate = useNavigate();

		const userStatus = useMemo(
			() => userInfo?.status || user?.status || "inactive",
			[userInfo, user]
		);

		useEffect(() => {
			if (userStatus !== "active") setOpenModal(true);
		}, [userStatus]);

		const description = useMemo(() => {
			if (!user) return statusMessages.default;
			return statusMessages[userStatus] || statusMessages.default;
		}, [userStatus]);

		if (isLoading || user === undefined) {
			return <FallbackLoader />;
		}

		if (openModal) {
			return (
				<Modal openModal={openModal}>
					<InfoModal
						description={description}
						action={() => navigate("/explore", { replace: true })}
						actionText="Ok"
					/>
				</Modal>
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
