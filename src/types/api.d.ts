// AUTH
interface RegisterUserParams {
	email: string;
	password: string;
	password_confirmation: string;
}

// MESSAGING
export type ChatProps = {
	chat_id?: string;
	type: "msg" | "error" | "intro-msg";
	message?: string;
	images?: string[];
	incoming?: boolean | string;
	outgoing?: boolean | string;
	timestamp?: number;
	error?: boolean;
	loading?: boolean;
};

export type NotificationType = {
	id: string;
	from: {
		id: string;
		username: string;
		profileImage: string;
	};
	type: "follow" | "like";
};

export type UserType = {
	// cover_image: string;
	// following: string[];
	// followers: string[];

	first_name: string | null;
	last_name: string | null;
	phone: string | null;
	null;
	bio: string | null;
	null;
	dob: string | null;
	gender: string | null;
	location: string | null;
	null;
	faith: string | null;
	null;
	height: string | null;
	null;
	education: string | null;
	null;
	email: string | null;
	password: string | null;
	null;
	profile_picture: string | null;
	null;
	created_at: string | null;
	updated_at: string | null;
	id: string | null;
	userId: string | null;
	full_name: string | null;
	is_email_yerified: string | null;
	is_verified: string | null;
	is_selfie_verified: string | null;
};

export type PostType = {
	_id: string;
	text: string;
	img: string;
	user: {
		username: string;
		profileImg: string;
		fullName: string;
	};
	comments: [
		{
			_id: string;
			text: string;
			user: {
				username: string;
				profileImg: string;
				fullName: string;
			};
		}
	];
	likes: string[];
};
