import { UserType } from "@/types/api";
import { useMemo } from "react";
import { useAuth } from "../context/AuthContext";

function useUser() {
	const { user } = useAuth();

	const userInfo: UserType | null = useMemo(() => {
		try {
			const currentUser = JSON.parse(
				sessionStorage.getItem("feelingz-currentUser") || "{}"
			);
			return user || currentUser;
		} catch (e) {
			return {};
		}
	}, []);
	return { userInfo };
}

export default useUser;
