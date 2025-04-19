interface CreatePreferenceParams {
	min_age: number | null;
	max_age: number | null;
	height: string;
	size: string;
	education: string;
	state: string;
	city: string;
	country: string;
	faith: string;
}

interface ChangePasswordParams {
	current_password: string;
	password: string;
	password_confirmation: string;
}
