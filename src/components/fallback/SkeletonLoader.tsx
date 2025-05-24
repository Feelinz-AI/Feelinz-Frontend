import { cn } from "@/lib/utils";

export function ChatSkeletonLoader() {
	return (
		<div className="flex-column min-w-[320px] size-full overflow-hidden">
			<div className="relative z-30 w-full px-3 py-2 border-b border-border-100">
				<div className="row-flex-start gap-3">
					<div className="relative size-12 rounded-full overflow-hidden bg-slate-200 animate-pulse" />
					<div className="flex-column flex-1">
						<div className="h-4 w-32 bg-slate-200 rounded animate-pulse" />
						<div className="mt-1 h-3 w-24 bg-slate-200 rounded animate-pulse" />
					</div>
				</div>
			</div>

			<div className="relative flex size-full flex-1 flex-col overflow-hidden bg-background shadow-inner">
				<div className="size-full overflow-y-auto px-3 pb-2 pt-4">
					<div className="flex flex-col gap-4">
						{Array.from({ length: 5 }).map((_, i) => (
							<div
								key={i}
								className={`flex ${
									i % 2 === 0 ? "justify-end" : "justify-start"
								}`}
							>
								<div
									className={`max-w-[55%] ${
										i % 2 === 0 ? "bg-slate-200" : "bg-slate-100"
									} rounded-lg p-3 w-full animate-pulse`}
								>
									<div className="h-2 w-full bg-slate-300 rounded mb-2" />
									<div className="h-2 w-3/4 bg-slate-300 rounded" />
								</div>
							</div>
						))}
					</div>
				</div>
			</div>

			<div className="flex-column gap-3 w-full py-2.5 pl-3 pr-4 border-t border-border-100 sm:min-h-[3rem]">
				<div className="row-flex relative w-full gap-4">
					<div className="row-flex w-full flex-1 gap-3 bg-slate-100 rounded-md py-2.5 px-3">
						<div className="h-6 flex-1 bg-slate-200 rounded animate-pulse" />
						<div className="w-6 h-6 bg-slate-200 rounded animate-pulse" />
					</div>
					<div className="w-6 h-6 bg-slate-200 rounded-full animate-pulse" />
				</div>
			</div>
		</div>
	);
}

export function SkeletonLoader({ loaderVariant }: { loaderVariant?: boolean }) {
	return (
		<div className="flex-column gap-5">
			{!loaderVariant &&
				Array.from({ length: 1 })?.map((_, index) => (
					<div key={index}>
						{/* Skeleton Loader for customers tab */}

						<div className="card card-inner">
							{Array.from({ length: 3 })?.map((_, idx) => (
								<div key={idx} className="flex-column gap-3.5">
									<div className="row-flex-btwn !items-start gap-4">
										<div className="flex-column gap-1.5">
											<span className="skeleton max-sm:!w-[70px] md:max-[840px]:!w-[78px] max-[450px]:!w-[50px]"></span>
											<p className="skeleton !h-2.5 !w-9" />
										</div>
										<div className="size-5 rounded-full bg-background-skeleton text-grey" />
									</div>
								</div>
							))}
						</div>
					</div>
				))}

			<div className={cn("row-flex-btwn gap-4 mt-2", loaderVariant && "mt-3")}>
				<div className="skeleton !w-[150px] !h-5" />
				{loaderVariant && (
					<div className="row-flex-start gap-3">
						<div className="skeleton !w-[70px] !h-5" />
						<div className="skeleton !w-[100px] !h-5" />
					</div>
				)}
			</div>

			{/* Skeleton Loader for table */}
			<div className="card h-[300px]">
				<div className="flex-column w-full gap-6 px-4">
					<div className="row-flex-start gap-3">
						<div className="!w-[150px] skeleton" />
						<div className="skeleton" />
					</div>
					<div className="!h-[220px] !w-full skeleton" />
				</div>
			</div>
		</div>
	);
}

export const ProfileHeaderSkeleton = () => {
	return (
		<div className="flex-column gap-2 w-full mb-4">
			<div className="flex gap-2 items-center">
				<div className="flex flex-1 gap-1">
					<div className="flex flex-col gap-1 w-full">
						<div className="skeleton h-52 w-full relative">
							<div className="skeleton h-20 w-20 rounded-full border absolute -bottom-10 left-3" />
						</div>
						<div className="flex-column gap-1 w0full px-4">
							<div className="skeleton h-6 mt-4 w-24 ml-auto rounded-full" />
							<div className="skeleton h-4 w-14 rounded-full mt-4" />
							<div className="skeleton h-4 w-20 rounded-full" />
							<div className="skeleton h-4 w-1/3 rounded-full" />
						</div>
					</div>
				</div>
			</div>

			<div className="skeleton w-full h-52 mt-8 px-3 mx-auto max-w-2xl" />
		</div>
	);
};

export const PostSkeleton = () => {
	return (
		<div className="flex flex-col gap-4 w-full py-1.5">
			<div className="flex gap-3 items-center">
				<div className="skeleton size-9 rounded-full shrink-0"></div>
				<div className="flex flex-1 flex-col gap-2">
					<div className="skeleton h-2 w-12 rounded-full"></div>
					<div className="skeleton h-2 w-24 rounded-full"></div>
				</div>
				<div className="skeleton size-6 rounded-full shrink-0"></div>
				<div className="skeleton size-6 rounded-full shrink-0"></div>
			</div>

			<div className="flex-column gap-2">
				<div className="skeleton h-4 w-full rounded-sm" />
				<div className="skeleton h-4 w-2/3 rounded-sm" />
			</div>
			<div className="skeleton h-52 w-full"></div>
		</div>
	);
};

export const PostDetailsSkeleton = () => {
	return (
		<div className="flex-column gap-2 w-full">
			<div className="relative h-[60vh] max-h-[420px] flex skeleton">
				<div className="absolute top-3 inset-x-2.5 sm:top-5 sm:inset-x-4 row-flex-btwn gap-4">
					<div className="skeleton size-8 rounded-full shrink-0"></div>
					<div className="skeleton size-8 rounded-full shrink-0"></div>
				</div>

				<div className="absolute bottom-4 left-4 md:left-6 md:bottom-6 skeleton h-4 w-2/3 rounded" />
			</div>

			<div className="flex-column gap-8 w-full mt-8 mb-6 px-3 mx-auto max-w-2xl">
				<div className="skeleton w-full h-24 " />
				<div className="skeleton w-full h-28 " />
			</div>
		</div>
	);
};

export const PickLoader = () => {
	return (
		<div className="rounded-xl border bg-card shadow-card">
			<div className="flex flex-row justify-between items-center gap-4 py-2.5 px-3 md:px-3.5 border-b border-input">
				<div className="skeleton h-4 w-1/3" />
				<div className="skeleton h-4 w-[80px] md:w-[150px] rounded-sm" />
			</div>

			<div className="skeleton h-52 w-full"></div>

			<div className="row-flex-btwn gap-4 py-2.5 px-3">
				<div className="skeleton size-5 rounded-full" />
				<div className="skeleton size-5 rounded-full" />
			</div>
		</div>
	);
};

export const ReactionSkeleton = () => {
	return (
		<div className="flex flex-col gap-4 w-full">
			<div className="row-flex-start gap-2 items-center pl-1">
				<div className="skeleton size-6 rounded-full shrink-0"></div>
				<div className="skeleton h-4 w-12 rounded"></div>
			</div>

			<div className="grid grid-cols-[max-content_1fr_max-content] items-center gap-3">
				<div className="skeleton size-9 rounded-full shrink-0"></div>
				<div className="skeleton h-4 w-2/3 rounded-full shrink-0"></div>
				<div className="skeleton w-2.5 h-4 rounded-md shrink-0"></div>
			</div>

			<div className="skeleton h-28 w-full"></div>

			<div className="mr-2 ml-auto text-end skeleton w-10 h-4 rounded-md shrink-0"></div>
		</div>
	);
};

export const NotificationSkeleton = () => {
	return (
		<div className="w-full py-1.5">
			<div className="flex gap-3 items-center">
				<div className="skeleton size-9 rounded-full shrink-0"></div>

				<div className="flex flex-1 flex-col gap-2">
					<div className="skeleton h-2 w-[80%] rounded-full"></div>
					<div className="skeleton h-2 w-12 rounded-full"></div>
				</div>
			</div>
		</div>
	);
};
