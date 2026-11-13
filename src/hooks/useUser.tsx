import { useAuth } from "../context/AuthContext";
import { getAccessToken } from "@/lib/axios";

function useUser() {
	const { user, token } = useAuth();

	return {
		userInfo: { ...user, gender: "female" },
		userToken: token || getAccessToken(),
	};
}

export default useUser;
