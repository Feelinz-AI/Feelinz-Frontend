import React, { useEffect, useRef } from "react";

type Props = {
	open: boolean;
	setOpen: React.Dispatch<React.SetStateAction<boolean>>;
};

function useHandleClickOutside({ open, setOpen }: Props) {
	const contentRef = useRef<HTMLDivElement>(null);
	const triggerRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		const handleClickOutside = (event: MouseEvent) => {
			const target = event.target as Node;

			// Check if the click is outside the dropdown content or the dropdown trigger
			if (
				contentRef.current &&
				!contentRef.current.contains(target) &&
				triggerRef.current &&
				!triggerRef.current.contains(target)
			) {
				setOpen(false); // Close the dropdown();
			}
		};

		// Add event listener only when dropdown is open
		if (open) {
			document.addEventListener("mousedown", handleClickOutside);
		} else {
			document.removeEventListener("mousedown", handleClickOutside);
		}

		return () => {
			document.removeEventListener("mousedown", handleClickOutside);
		};
	}, [open]);

	return { contentRef, triggerRef };
}

export default useHandleClickOutside;
