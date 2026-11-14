type HeartUserType = "heart" | "unheart";

interface DiscoveryProfile {
	id: string;
	selfie: string;
	avatar: string;
	cover_pic: string;
	gender: string | null;
	occupation: string | null;
	role: string;
	status: string;
	is_verified: number;
	created_at: string;
	updated_at: string;
}

interface KnowMoreRequest {
	user_one: string;
	user_two: string;
	id: string;
	expires_at: string;
	updated_at: string;
	created_at: string;
}

interface CheckSessionType {
	status: string; // exipred
	countdown: string; // "00:00:44"
	source: string;
}

interface GetDiscoveryProfilesResponse extends ApiResponse<
	DiscoveryProfile[]
> {}
interface GetCheckSessionResponse extends ApiResponse<CheckSessionType | null> {}
interface KnowMoreRequestResponse extends ApiResponse<KnowMoreRequest> {}
interface HeartUserResponse extends ApiResponse<{
	message: string;
	status: boolean;
}> {}
interface CreateNewSessionResponse extends ApiResponse<{
	message: string;
	countdown: string; // 40 secs
}> {}
