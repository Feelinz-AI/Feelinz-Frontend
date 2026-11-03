export interface QueryParams {
	page?: number;
	limit?: number;
	status?: string;
	search?: string;
	sort?: string;
}

export interface GenericDataResponse {
	message: string;
	status: boolean;
	statusCode?: number;
}

export interface PaginationMeta {
	page: number;
	limit: number;
	total?: number;
	totalPages: number;
	count?: number;
}

export interface ApiResponse<T = any> extends GenericDataResponse {
	data?: T;
}

export interface SelectOption {
	label: string | React.ReactNode;
	value: string;
}
