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
}

interface ChatParamsMutation {
	chat_id: string;
	user_id: string;
}

interface SendMessageParams {
	id: string;
	chat_id: string;
	message: string;
	attachments?: string[];
}
