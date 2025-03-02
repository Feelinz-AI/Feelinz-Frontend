import FallbackLoader from "@/components/fallback/FallbackLoader";
import BackArrow from "@/components/reuseables/BackArrow";
import CustomIcon from "@/components/reuseables/CustomIcon";
import AvatarWrapper from "@/components/ui/components/AvatarWrapper";
import images from "@/constants/images";
import { ArrowBack, BellFill, BookmarkOutline } from "@/constants/icons";
import { useEffect } from "react";
import { toast } from "sonner";

function PostDetails() {
	const isError = false;
	const isLoading = false;

	useEffect(() => {
		if (isError) {
			toast.info("Error loading details");
		}
	}, [isError]);

	const post = {
		banner: images.post_1,
		title: "4 Things to never do as a single lady in your late 20",
	};
	const content = [
		{
			introduction:
				"As a single woman in her late 20s, navigating the dating landscape can be an exhilarating yet daunting experience. The thrill of meeting new people and the hope of finding a meaningful connection can be both exciting and overwhelming. Here are four key pitfalls to steer clear of as you embark on this journey",
		},
		{
			label: "Rushing into Relationships:",
			body: "It’s easy to feel pressured to settle down when you see friends tying the knot and starting families. \n However, it’s crucial to resist the urge to rush into a relationship simply because it seems like the next logical step. Instead, take your time to find a partnership that genuinely brings you joy and satisfaction. Remember, a fulfilling relationship is built on mutual respect and understanding, not on societal.",
		},
	];

	return (
		<>
			{isLoading ? (
				<div className="loader-container">
					<FallbackLoader />
				</div>
			) : (
				<>
					{/* BANNER */}
					<div className="relative h-[60vh] max-h-[420px] flex overflow-hidden">
						<div
							className="flex w-full flex-grow bg-cover bg-no-repeat bg-center"
							style={{ backgroundImage: `url('${post.banner}')` }}
						/>

						<div className="absolute top-3 inset-x-2.5 sm:top-5 sm:inset-x-4 row-flex-btwn gap-4">
							<BackArrow>
								<CustomIcon
									icon={ArrowBack}
									iconBgVariant={"show-bg"}
									containerClassName="bg-background opacity-60"
									className="hover:opacity-100"
								/>
							</BackArrow>

							<CustomIcon
								icon={BookmarkOutline}
								iconBgVariant={"show-bg"}
								containerClassName="bg-background opacity-60"
								className="hover:opacity-100"
							/>
						</div>

						<div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/30 via-30% pointer-events-none" />

						<div className="absolute bottom-4 left-4 md:left-6 md:bottom-6 text-white">
							<h2 className="text-2xl sm:text-3xl">{post.title}</h2>
						</div>
					</div>

					{/* CONTENT */}
					<div className="max-w-2xl mx-auto sm:mt-3 mb-8">
						<div className="grid grid-cols-[max-content_1fr_max-content] items-center gap-3.5 py-3 px-4 border-b border-border">
							<AvatarWrapper />
							<h3 className="flex-1">All the Single Ladies</h3>
							<CustomIcon icon={BellFill} className="size-7 md:size-8" />
						</div>

						<div className="flex-column gap-6 mt-4 max-lg:px-3">
							<p className="">
								{content[0]?.introduction &&
									content[0]?.introduction.split("\n").map((line, index) =>
										line.trim() !== "" ? (
											<p key={index} className="">
												{line}
											</p>
										) : (
											<br key={index} />
										)
									)}
							</p>

							<div className="flex-column gap-6">
								{content.slice(1).map((paragraph, idx) => {
									return (
										<div key={idx} className="flex-column gap-4">
											<h3 className="font-bold text-base">
												{paragraph?.label}
											</h3>

											<p className="">
												{paragraph?.body &&
													paragraph?.body
														.split("\n")
														.map((line, index) =>
															line.trim() !== "" ? (
																<p key={index}>{line}</p>
															) : (
																<br key={index} />
															)
														)}
											</p>
										</div>
									);
								})}
							</div>
						</div>
					</div>
				</>
			)}
		</>
	);
}

export default PostDetails;
