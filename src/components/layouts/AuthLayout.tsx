import CustomIcon from "@/components/reuseables/CustomIcon";
import ErrorBoundary from "@/components/fallback/ErrorBoundary";
import { Logo } from "@/constants/icons";
import { cn } from "@/lib/utils";
import { Outlet, useLocation } from "react-router-dom";

export default function AuthLayout() {
	const { pathname } = useLocation();
	const isVerifyPhotoPage = pathname === "/verify-photo";

	const showOnboardingScreens = ["/signin", "/signup"].includes(pathname);
	return (
		<div
			className={cn(
				"relative flex-column lg:grid  bg-background size-full overflow-x-hidden",
				showOnboardingScreens && " grid-cols-2",
			)}
		>
			{showOnboardingScreens && (
				<div className="hidden bg-secondary lg:flex size-full items-end py-[min(10%,_3.5rem)] px-[min(8%,_2rem)]">
					<h1 className="bg-clip-text text-transparent bg-gradient-to-b from-neutral-50 to-neutral-200 ">
						Discover a world of <br /> possibilities tailored just for you.
					</h1>
				</div>
			)}

			<div
				className={cn(
					"relative w-full max-lg:h-full grid place-items-center flex-column gap-4 p-6 lg:py-8 sm:gap-6 overflow-y-auto",
				)}
			>
				<div className="relative min-w-[280px] flex-1 grid place-items-center w-full max-w-[420px] lg:max-w-[410px]">
					<div className="flex-column items-center gap-4 md:gap-6 w-full">
						{!isVerifyPhotoPage && (
							<CustomIcon icon={Logo} className="w-[100px] md:h-[34px]" />
						)}
						<div className="w-full flex-column min-h-[max(300px,_50vh)] gap-4 md:gap-5  items-center">
							<ErrorBoundary resetKeys={[pathname]}>
								<Outlet />
							</ErrorBoundary>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
}
