import {
	AlertDialog,
	AlertDialogContent,
	AlertDialogHeader,
	AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { AlertDialogDescription } from "@radix-ui/react-alert-dialog";
import { ReactNode } from "react";
import { Close } from "@/constants/icons";
import { cn } from "@/lib/utils";

type ModalProps = {
	title?: string;
	description?: string;
	children?: ReactNode;
	openModal: boolean;
	modalStyles?: string;
	showCloseIcon?: boolean;
	setOpenModal?: () => void;
};

export function Modal({
	title,
	description,
	children,
	openModal,
	showCloseIcon,
	setOpenModal,
	modalStyles,
}: ModalProps) {
	return (
		<AlertDialog
			open={openModal}
			onOpenChange={() => (setOpenModal ? setOpenModal() : null)}
		>
			{/* we will trigger the opening of the dialog somewhere else */}

			<AlertDialogContent
				style={{ zIndex: 999 }}
				className={cn(
					"block border-none remove-scrollbar mx-auto max-h-[570px] md:max-h-[590px] min-h-[200px] max-w-lg overflow-x-clip overflow-y-auto rounded-xl py-5 px-4 md:p-5 shadow-lg max-sm:w-[90%] sm:min-w-[400px]",
					modalStyles
				)}
			>
				<div className="absolute right-3 top-3">
					{showCloseIcon && (
						<span
							className="icon-div group active:scale-95"
							onClick={setOpenModal}
							title="close"
							style={{
								zIndex: "1000",
							}}
						>
							<Close
								size="18"
								className="cursor-pointer  transition-colors group-hover:text-foreground-100"
							/>
						</span>
					)}
				</div>

				<AlertDialogHeader>
					<AlertDialogTitle
						className={cn("text-xl sm:text-2xl hidden", title && "block")}
					>
						{title}
					</AlertDialogTitle>

					<AlertDialogDescription
						className={cn(
							"max-sm:text-center hidden leading-5",
							description && "block"
						)}
					>
						{description}
					</AlertDialogDescription>
				</AlertDialogHeader>

				{children}
			</AlertDialogContent>
		</AlertDialog>
	);
}
