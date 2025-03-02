import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "@/redux/store";

export type Status =
	| "Success"
	| "Approved"
	| "Verified"
	| "Not Verified"
	| "Active"
	| "Deactivated"
	| "Declined"
	| "Published"
	| "Unpublished";

export type User = {
	userId: string;
	name: string;
	email: string;
	isVerified: boolean;
};

export type FilterOptionsType = {
	[key: string]: { label: string; value: string }[];
};

export type OptionType = {
	label: string;
	value: string;
};

export type SidebarLinksProp = {
	icon: any;
	label: string;
	href?: string;
	tag?: string;
	idx?: number;
};

export type NavLinkProps = {
	label: string;
	href: string;
	tag: string;
	idx?: number;
	menu?: boolean;
};

export interface CropperDimensionProps {
	width: number | null;
	height: number | null;
	top: number | null;
	left: number | null;
}

export const useAppSelector = useSelector.withTypes<RootState>();
export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
