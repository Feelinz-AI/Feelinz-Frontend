import { useMemo } from "react";
import { useGetUserProfile } from "@/server/actions/profile/useProfile";
import { useAuth } from "../context/AuthContext";
import { getAccessToken } from "@/lib/axios";

function useUser() {
	const { user, token } = useAuth();
	const userToken = token || getAccessToken();
	const isAuthenticated = Boolean(user && userToken);

	const { data: userProfile } = useGetUserProfile(isAuthenticated);

	const userInfo = useMemo(() => {
		if (!user) return null;
		if (!userProfile) return user;
		return { ...user, ...userProfile };
	}, [user, userProfile]);

	return {
		userInfo,
		userToken,
	};
}

export default useUser;
