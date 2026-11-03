import { DefaultSession } from "next-auth";

export interface NextAuthUserType {
	auth: string;
	refreshToken?: string;
	role: string;
	firstName?: string;
	lastName?: string;
	email?: string;
	id?: string;
	permissions?: string[];
}

declare module "next-auth" {
	interface Session {
		user: NextAuthUserType & DefaultSession["user"];
	}

	interface User {
		status?: boolean;
		message?: string;
		data: NextAuthUserType;
	}
}

declare module "next-auth/jwt" {
	interface JWT extends Partial<NextAuthUserType> {}
}
