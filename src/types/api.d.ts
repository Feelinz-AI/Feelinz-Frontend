// AUTH
interface RegisterUserParams {
	name: string;
	email: string;
	password: string;
	password_confirmation?: string;
	recaptcha?: string | null;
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
	_id: string;
	fullName: string;
	username: string;
	bio: string;
	coverImage: string;
	profileImage: string;
	link: string;
	following: string[];
	followers: string[];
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
