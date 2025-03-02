import { PostSkeleton } from "@/components/fallback/SkeletonLoader";
import BackArrow from "@/components/reuseables/BackArrow";
import Post from "../_components/Post";

const Bookmarks = () => {
	const isLoading = false;

	return (
		<>
			<section className="flex-column gap-12 md:gap-16 page-container">
				<div className="hidden sm:grid grid-cols-[max-content,_1fr] gap-5 items-center">
					<BackArrow />

					<h2 className="text-center">Bookmarks</h2>
				</div>

				{isLoading ? (
					<PostSkeleton />
				) : (
					<ul className="mt-4 flex-column gap-6 lg:gap-8">
						{Array.from({ length: 4 }).map((_, idx) => (
							<Post key={idx} />
						))}
					</ul>
				)}
			</section>
		</>
	);
};

export default Bookmarks;
