"use client";

import API from "@/lib/axios";
import {
	useQuery,
	useMutation,
	UseQueryOptions,
	UseMutationOptions,
} from "@tanstack/react-query";
import { AxiosError } from "axios";
import { toast } from "sonner";

export function useGet<T>(
	key: string[],
	url: string,
	options?: Omit<UseQueryOptions<T, AxiosError>, "queryKey" | "queryFn">,
) {
	return useQuery<T, AxiosError>({
		queryKey: key,
		queryFn: async () => {
			const response = await API.get<T>(url);
			return response.data;
		},
		...options,
	});
}

export function usePost<T, TVariables>(
	url: string,
	options?: UseMutationOptions<T, AxiosError, TVariables>,
	method: "post" | "put" | "patch" = "post",
) {
	const { onSuccess, onError, onSettled, ...restOptions } = options || {};

	return useMutation<T, AxiosError, TVariables>({
		...restOptions,
		mutationFn: async (data: TVariables) => {
			const response = await API[method](url, data);
			return response.data;
		},
		onSuccess: (...args) => {
			const data = args[0];
			toast.success((data as { message?: string })?.message || "Success");
			if (onSuccess) onSuccess(...args);
		},
		onError: (...args) => {
			const error = args[0].response?.data as { message?: string };
			toast.error(error?.message || "An error occurred");
			if (onError) onError(...args);
		},
		onSettled: (...args) => {
			if (onSettled) onSettled(...args);
		},
	});
}
