import { motion } from "framer-motion";
import { sidebarLinks } from "@/constants";
import { Close } from "@/constants/icons";
import { animateFn, linksAni, revealMenu, slideinVariant } from "@/lib/animate";
import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { setOpenMenu } from "@/redux/features/appSlice";
import { useAppDispatch, useAppSelector } from "@/types/index.d";
import { SidebarLinksProp } from "../types/index.d";

function Menu() {
	const dispatch = useAppDispatch();

	return (
		<motion.div
			style={{ zIndex: 999 }}
			className="fixed inset-0 block h-dvh w-full overflow-hidden bg-black/30 backdrop-blur-sm md:hidden"
			{...animateFn(revealMenu)}
			onClick={() => dispatch(setOpenMenu(false))}
		>
			<motion.div
				{...animateFn(slideinVariant)}
				className="menu remove-scrollbar flex-column absolute left-0 top-0 isolate h-full w-[85%] max-w-[500px] overflow-hidden bg-background px-1.5 pr-2 pb-6 pt-[max(6rem,_15vh)] backdrop-blur-sm grid place-items-center"
				onClick={(e) => e.stopPropagation()}
			>
				<span
					className="icon absolute right-4 top-4 p-1 transition-colors active:scale-95"
					onClick={() => dispatch(setOpenMenu(false))}
					title="close-menu"
				>
					<Close className="z-[50] cursor-pointer text-foreground size-7" />
				</span>

				<ul className="flex-column w-[70%] h-full gap-6 text-base">
					{sidebarLinks
						.filter((link) => link.tag !== "more")
						.map((link, idx) => (
							<NavLinks key={idx} {...link} idx={idx} />
						))}
				</ul>
			</motion.div>
		</motion.div>
	);
}

export default Menu;

type NavLinkProps = SidebarLinksProp & {
	idx?: number;
};

function NavLinks({ label, href, icon: Icon, idx, tag }: NavLinkProps) {
	const { pathname } = useLocation();
	const isActive = pathname === href;

	const { openMenu } = useAppSelector((state) => state.appState);
	const dispatch = useAppDispatch();

	const handleClick = () => {
		if (openMenu) dispatch(setOpenMenu(false));
	};

	return (
		<li className="relative w-max">
			<Link
				title={tag}
				to={href!}
				{...animateFn(linksAni, idx)}
				onClick={() => handleClick()}
				className={cn("row-flex-start gap-3 py-3.5 px-3 transition-all")}
			>
				{Icon && (
					<Icon className={cn("size-5", isActive && "stroke-variant")} />
				)}

				<motion.span
					className={cn(
						"capitalize mt-px",
						isActive && "font-semibold text-foreground"
					)}
				>
					{label}
				</motion.span>
			</Link>
		</li>
	);
}
