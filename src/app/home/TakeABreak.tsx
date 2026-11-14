import CustomButton from "@/components/reuseables/CustomButton";
import { showToast } from "@/lib/utils";
import {
	setBreakDuration,
	setCurrentHomeScreen,
} from "@/redux/features/appSlice";
import { useAppDispatch, useAppSelector } from "@/types";
import { Link } from "react-router-dom";

const TakeABreak = () => {
	const dispatch = useAppDispatch();
	const { breakDuration } = useAppSelector((state) => state.appState);

	const handleResumeDiscovery = () => {
		dispatch(setBreakDuration(null));
		dispatch(setCurrentHomeScreen("ready"));
		showToast("success", "Discovery resumed");
	};

	return (
		<div className="page-container h-[calc(100svh-(var(--header-height)+100px))] !py-6">
			<div className="size-full grid place-items-center">
				<div className="flex-column items-center text-center w-full max-w-[380px] sm:max-w-[420px] px-2">
					<h1 className="text-2xl sm:text-3xl font-bold text-foreground tracking-tight">
						Take a Break.
					</h1>

					<p className="mt-2.5 text-sm sm:text-base text-foreground-100">
						Dating is better when it isn’t constant.
					</p>

					{breakDuration && (
						<span className="mt-4 inline-flex items-center rounded-full bg-amber-100/80 px-3.5 py-1 text-xs font-semibold text-foreground">
							{breakDuration} break active
						</span>
					)}

					<div className="mt-6 flex-column items-center gap-1 text-sm sm:text-base text-foreground-100">
						<p>Step away.</p>
						<p>Explore will still be here.</p>
					</div>

					<CustomButton
						title="Resume discovery"
						variant="accent"
						onClick={handleResumeDiscovery}
						className="mt-6 !w-full !max-h-12 !py-3.5 !rounded-xl !text-foreground !font-bold !normal-case text-sm sm:text-base"
					/>

					<Link
						to="/explore"
						className="mt-6 text-sm sm:text-base font-bold text-foreground underline underline-offset-4 transition hover:opacity-75"
					>
						Read something in Explore
					</Link>
				</div>
			</div>
		</div>
	);
};

export default TakeABreak;
