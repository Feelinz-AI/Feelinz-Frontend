interface NotificationData {
	chat_id: string;
	sender_id: string;
	sender_name: string;
	message: string;
	type: string;

	// TODO
	article_id: string;
	content: string;
	sender_avatar?: string;
	sender_occupation?: string;
	status?: "pending" | "accepted" | "rejected" | string;
}

interface NotificationType {
	id: string;
	type: string;
	notifiable_type: string;
	notifiable_id: string;
	data: NotificationData;
	read_at: string | null;
	created_at: string;
	updated_at: string;
}

interface GetAllNotificationsResponse extends PaginatedResponse<
	NotificationType[]
> {
	notifications?: NotificationType[];
}
