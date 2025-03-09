import Search from "@/components/reuseables/Search";
import { PostSkeleton } from "@/components/fallback/SkeletonLoader";
import Post from "../_components/Post";
import { useState } from "react";

function Explore() {
	//@ts-ignore
	const [isLoading, setIsLoading] = useState(false);

	return (
		<div className="flex-column gap-4 page-container">
			<Search disabled={isLoading} onChange={() => null} />

			{isLoading ? (
				<div className="flex-column gap-3 mt-4">
					{Array.from({ length: 3 }).map((_, idx) => (
						<PostSkeleton key={idx} />
					))}
				</div>
			) : (
				<ul className="mt-4 flex-column gap-6 lg:gap-8">
					{Array.from({ length: 4 }).map((_, idx) => (
						<Post key={idx} />
					))}
				</ul>
			)}
		</div>
	);
}

export default Explore;
