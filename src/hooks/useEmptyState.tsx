import CustomEmptyList from "@/components/reuseables/CustomEmptyList";
import { showToast } from "@/lib/utils";
import { ReactNode, useEffect, useMemo } from "react";

type Props = {
	data: any;
	isError: boolean;
	showToastPopup?: boolean;
	error: any;
	noResultTitle?: string;
	errorTitle?: string;
	noResultSubText?: string;
	errorSubText?: string;
	icon?: any;
	footerSection?: ReactNode;
};

function useEmptyState({
	data,
	isError,
	showToastPopup,
	error,
	noResultTitle,
	errorTitle,
	noResultSubText,
	errorSubText,
	icon: Icon,
	footerSection,
}: Props) {
	useEffect(() => {
		if (isError && showToastPopup && error) {
			const message = (error as any)?.message || "Something went wrong";
			showToast("info", message, "Please try again.");
		}
	}, [isError]);

	const emptyState: ReactNode = useMemo(() => {
		let title;
		let subText;

		if (data?.length === 0) {
			title = noResultTitle || "No results";
			subText = noResultSubText || "";
		} else if (isError) {
			title = (error as any)?.message || errorTitle || "Something went wrong";
			subText = errorSubText || "Please try again!";
		}
		return (
			<CustomEmptyList
				title={title!}
				subText={subText!}
				{...(Icon && {
					icon: Icon,
					iconVariant: "show-icon",
				})}
				{...(footerSection && {
					footerSection: footerSection,
				})}
			/>
		);
	}, [data, isError]);

	return { emptyState };
}

export default useEmptyState;
