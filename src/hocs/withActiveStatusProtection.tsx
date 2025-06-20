import { useLayoutEffect, useMemo, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { Modal } from "@/components/ui/components/Modal";
import { useNavigate } from "react-router-dom";
import FallbackLoader from "@/components/fallback/FallbackLoader";
import InfoModal from "@/app/_components/info-modal";

const withActiveStatusProtection = <P extends object>(
	WrappedComponent: React.ComponentType<P>
) => {
	const ProtectedComponent = (props: P) => {
		const { user } = useAuth();
		const [openModal, setOpenModal] = useState(false);
		const navigate = useNavigate();

		useLayoutEffect(() => {
			if (user?.status !== "active") setOpenModal(true);
		}, [user, setOpenModal]);

		const { description } = useMemo(() => {
			let description = "";
			switch (user?.status) {
				case "banned":
					description =
						"Your account is suspended. You can only access the explore page.";
					break;
				case "inactive":
					description =
						"Your account is currently under review and is yet to be activated. You can only access the explore page.";
					break;
				default:
					description =
						"Your account is yet to be activated. You can only access the explore page.";
			}

			return { description };
		}, [user]);

		if (user === undefined) {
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

	return ProtectedComponent;
};

export default withActiveStatusProtection;
