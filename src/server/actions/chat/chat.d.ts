interface MessageType {
	id: string;
	chat_id: string;
	message: string;
	attachments?: string[];
	incoming: boolean;
	outgoing: boolean;
	timestamp: string;
	status: "pending" | "sent";
}

interface ChatType {
	id: string;
	user: UserType;
	messages: MessageType[];
	createdAt: string;
	expiresAt: string;
	consented: boolean;
	pendingConsent: boolean;
	is_blocked: boolean;
	is_reported: boolean;
}

interface ChatParamsMutation {
	chat_id: string;
}

interface SendMessageParams {
	chat_id: string;
	message: string;
	attachments?: string[];
}
