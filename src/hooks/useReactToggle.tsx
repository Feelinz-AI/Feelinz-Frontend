import { toggleReactToPost } from "@/redux/features/postSlice";
import { useReactToArticle } from "@/server/actions/explore/useExplore";
import { useAppDispatch } from "@/types";
import useUser from "./useUser";

interface Article {
	id: string;
	[key: string]: any;
}

interface Props {
	reaction: ArticleReactionType;
	article: Article;
	setReaction: React.Dispatch<React.SetStateAction<ArticleReactionType>>;
}
function useReactToggle({ reaction, article, setReaction }: Props) {
	const { mutateAsync: toggleReactToArticle } = useReactToArticle();
	const dispatch = useAppDispatch();
	const { userInfo } = useUser();

	const handleReaction = async (
		action: "like" | "dislike" | null,
		callback?: () => void,
	) => {
		const previousReaction = reaction;

		setReaction(action);

		try {
			dispatch(
				toggleReactToPost({
					post_id: article.id,
					reaction: action,
					user_id: userInfo?.id || "",
				}),
			);
			await toggleReactToArticle({
				article_id: article.id,
				user_id: userInfo?.id || "",
				reaction_type: action === null ? "clear" : action,
			});

			callback?.();
		} catch (error: any) {
			console.error("Error updating reaction:", error);
			dispatch(
				toggleReactToPost({
					post_id: article.id,
					reaction: previousReaction,
					user_id: userInfo?.id || "",
				}),
			);
			setReaction(previousReaction);
		}
	};

	return { handleReaction };
}

export default useReactToggle;
