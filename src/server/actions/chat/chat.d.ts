interface MessageType {
	type: "msg" | "error" | "intro-msg";
	id: string;
	chat_id: string;
	message: string;
	attachments?: string[];
	incoming?: boolean;
	outgoing?: boolean;
	timestamp?: string;
	status?: "pending" | "sent";

	error?: boolean;
	loading?: boolean;
}

interface SendMessageParams {
	chat_id: string;
	message: string;
	attachments?: string[];
}

interface ChatParamsMutation {
	chat_id: string;
}

interface UserChats {
	chat_id: string;
	other_user: {
		id: string;
		name: string;
		first_name: string;
		occupation: string;
		location: string;
		avatar: string;
	};
	last_message: {
		id: number;
		message: string;
		sender_id: string;
		type: string;
		created_at: string;
	} | null;
	status: string; // pending, accepted, rejected
	created_at: string;
	expires_at: string | null;
	is_consented?: boolean;
}

interface MessageResponseType {
	chat_id: string;
	message: string;
	sender_id: string;
	updated_at: string;
	created_at: string;
	id: number;
	chat: {
		id: string;
		user_one: string;
		user_two: string;
		status: string;
		expires_at: string | null;
		created_at: string;
		updated_at: string;
	};
}

interface MessageResponseType {
	id: string;
	chat_id: string;
	message: string;
	type: "text";
	sender: {
		id: string;
		first_name: string | null;
	};
	created_at: string;
	updated_at: string;
}

interface GetUserChatsResponse extends ApiResponse<UserChats[]> {}
interface GetUserChatMessagesResponse extends ApiResponse<{
	data: MessageResponseType[];
}> {}
