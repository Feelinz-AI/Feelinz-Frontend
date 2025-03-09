import BackArrow from "@/components/reuseables/BackArrow";

function Friends() {
	return (
		<section className="flex-column gap-8 md:gap-12 page-container">
			<div className="hidden sm:grid grid-cols-[max-content,_1fr] gap-5 items-center">
				<BackArrow />

				<h2 className="text-center md:text-2xl max-sm:ml-[-1.5rem]">Friends</h2>
			</div>

			{/* Question */}
			<div className="grid place-items-center h-[60svh] sm:h-[55svh] px-2">
				<h3 className="text-2xl md:text-3xl text-center tracking-tighter">
					Coming soon...!
				</h3>
			</div>
		</section>
	);
}

export default Friends;
