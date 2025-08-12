import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { decryptObject } from "@/lib";

function useUser() {
	const { user } = useAuth();
	const [userInfo, setUserInfo] = useState<any>(null);
	const [userToken, setUserToken] = useState<any>(null);

	useEffect(() => {
		const loadUser = async () => {
			try {
				const token = JSON.parse(
					localStorage.getItem("feelingz-token") || "null"
				);

				const encryptedUser =
					localStorage.getItem("feelingz-currentUser") || "";
				const currentUser = encryptedUser
					? await decryptObject(encryptedUser)
					: null;

				setUserInfo(user || currentUser);
				setUserToken(token);
			} catch (e) {
				console.error("Error loading user from storage", e);
				setUserInfo(null);
				setUserToken(null);
			}
		};

		loadUser();
	}, [user]);

	return { userInfo, userToken };
}

export default useUser;
