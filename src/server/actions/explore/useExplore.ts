import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { exploreApi } from ".";
import dayjs from "dayjs";

// QUERIES ----------------------------------------------------------------
export const useGetAllExplorePosts = () => {
	return useQuery({
		queryKey: ["getAllArticles"],
		queryFn: () => exploreApi.getAllArticles(),

		select: (data: any) => {
			const response = data.data;

			const annoucementData = response?.map((announcement: any) => ({
				id: announcement.id,
				subject: announcement.subject,
				publishDate: announcement.publishDate
					? dayjs(announcement.publishDate).format("DD-MM-YYYY h:mmA")
					: null,
			}));

			return annoucementData;
		},
	});
};

//MUTATIONS
export const useCreatePost = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (data: any) => exploreApi.createPost(data),
		onError: (error: any) => console.error("Create Post Error]", error),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["getAllArticles"] });
		},
	});
};
