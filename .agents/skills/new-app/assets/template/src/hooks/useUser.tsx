"use client";

import { signOut, useSession } from "next-auth/react";
import { setAccessToken } from "@/lib/axios";

export function useUser() {
	const { data: session, status } = useSession();
	const token = (session?.user as any)?.auth;

	const currentUser = {
		id: (session?.user as any)?.id,
		email: session?.user?.email,
		role: (session?.user as any)?.role || "User",
		auth: token,
		firstName: (session?.user as any)?.firstName || "",
		lastName: (session?.user as any)?.lastName || "",
	};

	const handleLogout = async () => {
		try {
			setAccessToken(null);
			await signOut({ callbackUrl: "/" });
		} catch (error) {
			console.error("Logout error:", error);
		}
	};

	return {
		session,
		token,
		currentUser,
		isAuthenticated: status === "authenticated",
		isLoading: status === "loading",
		handleLogout,
	};
}

export default useUser;
