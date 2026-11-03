import FallbackLoader from "@/components/fallback/FallbackLoader";
import { Magnetic } from "@/components/motion-primitives/magnetic";
import CustomButton from "@/components/reuseables/CustomButton";
import {
	Card,
	CardContent,
	CardFooter,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Modal } from "@/components/ui/components/Modal";

import { CheckIcon } from "@/constants/icons";
import { useAuth } from "@/context/AuthContext";
import useEmptyState from "@/hooks/useEmptyState";
import { cn, showToast } from "@/lib/utils";
import {
	useGetAllPlans,
	useGetUserSubscription,
} from "@/server/actions/utils/useUtils";
import { motion } from "framer-motion";
import { useCallback, useMemo, useState } from "react";
import { parseAsStringLiteral, useQueryState } from "nuqs";
import InfoModal from "../_components/info-modal";

const MODAL_STATES = ["cancel-subscription"] as const;
type ModalStateType = (typeof MODAL_STATES)[number];

function Subscription() {
	const { handleVerificationPayment, user } = useAuth();
	const [selectedPlan, setSelectedPlan] = useState<PlanType | null>(null);
	const [isLoading, setIsLoading] = useState<
		false | { id: number; loading: boolean }
	>(false);
	const [modalParam, setModalParam] = useQueryState(
		"modal",
		parseAsStringLiteral<ModalStateType>(MODAL_STATES).withOptions({
			shallow: true,
		}),
	);

	const {
		data: userSubscription,
		isLoading: isFetchingUserPlan,
		isError,
	} = useGetUserSubscription();
	const { data: allPlans } = useGetAllPlans();

	const { plans, userPlan } = useMemo(() => {
		const userPlan = allPlans?.find(
			(plan) => plan.id === userSubscription?.subscription?.plan_id,
		);
		const plans = Array.isArray(allPlans)
			? [...allPlans]?.reverse()?.map((plan) => {
					// const plans = Array.from({ length: 3 }).map((plan: any, idx) => {
					return {
						id: plan?.id,
						name: plan?.name || "Free Plan",
						slug: plan?.slug,
						price: plan?.price,
						amount: plan?.price ? `₦${plan?.price}` : "₦0.00",
						duration_days: plan?.duration_days
							? `${plan?.duration_days} days`
							: "0 days",
						isActive: plan?.is_active || false,
						features: ["Free Chat", "Custom domain", "Email and Chat Support"],
					};
				})
			: [];

		userPlan && setSelectedPlan(userPlan as any);
		// setSelectedPlan(test_plan as any);

		return { plans, userPlan };
	}, [allPlans]);

	const handleSelectPlan = useCallback(
		async (plan: PlanType) => {
			if (plan.slug === "freemium") {
				return alert("You currently cannot downgrade to freemium");
			}
			setIsLoading({ id: plan.id, loading: !plans || plans.length === 0 });

			const data = {
				email: user?.email || "",
				amount:
					typeof plan.price === "string"
						? Math.ceil(parseInt(plan.price))
						: Math.ceil(plan.price),
				slug: plan.slug as SubscriptionSlugType,
			};

			try {
				await handleVerificationPayment(data);

				setSelectedPlan(plan);
			} catch (error: any) {
				console.log("ERROR", error);
			} finally {
				setIsLoading(false);
			}
		},
		[handleVerificationPayment, user?.email],
	);

	const onDelete = useCallback(() => {
		setModalParam(null);
	}, [setModalParam]);

	const { emptyState } = useEmptyState({
		data: allPlans,
		isError,
		noResultTitle: "No plans found",
		noResultSubText: "",
	});

	if (isFetchingUserPlan)
		return (
			<div className="loader-full">
				<FallbackLoader />
			</div>
		);

	return (
		<>
			<div className="flex-column gap-6 md:gap-12 page-container">
				<div className="row-flex-btwn gap-4 flex-wrap">
					<div className="border border-border shadow-md rounded-sm px-4 py-2.5">
						<p className="text-secondary font-semibold tracking-wide">
							{userPlan?.name && !userSubscription?.freemium
								? userPlan?.name
								: "Free Plan"}
						</p>
					</div>

					{userSubscription?.freemium === false && (
						<button
							onClick={() => setModalParam("cancel-subscription")}
							className="text-secondary font-semibold"
						>
							Cancel Subscription
						</button>
					)}
				</div>

				{/* <div className="rounded-lg py-2.5 px-3.5 border border-border bg-card text-foreground shadow-sm row-flex-btwn gap-4">
					<p className="font-semibold">Auto-Renew</p>

					<Switch id="auto-renew" />
				</div> */}
				{!plans || plans.length === 0 ? (
					emptyState
				) : (
					<div className="grid grid-cols-[repeat(auto-fit,_minmax(320px,_1fr))] gap-8 justify-items-center mt-8">
						{plans?.map((plan, index) => {
							const isSelected =
								plan.id === selectedPlan?.id ||
								(plan?.slug === "freemium" && !selectedPlan);

							return (
								<motion.div
									key={plan.id}
									initial={{ opacity: 0, y: 20 }}
									animate={{ opacity: 1, y: 0 }}
									transition={{ duration: 0.5, delay: 0.1 + index * 0.1 }}
									whileHover={{ y: -5 }}
									className="w-full row-flex"
								>
									<SubscriptionCard
										key={plan.id}
										plan={plan as any}
										userPlan={userSubscription}
										isSelected={isSelected}
										isLoading={isLoading}
										handleSelectPlan={handleSelectPlan}
									/>
								</motion.div>
							);
						})}
					</div>
				)}
			</div>

			<Modal openModal={modalParam === "cancel-subscription"}>
				<InfoModal
					description={"Are you sure you want to cancel your subscription?"}
					action={onDelete}
					actionText={"Yes, cancel"}
					cancelText="No"
					closeModal={() => setModalParam(null)}
					isLoading={false}
				/>
			</Modal>
		</>
	);
}

export default Subscription;

const SubscriptionCard = ({
	plan,
	isSelected,
	isLoading,
	handleSelectPlan,
}: {
	plan: PlanType;
	userPlan: any;
	isSelected: boolean;
	isLoading: any;
	handleSelectPlan: (plan: PlanType) => void;
}) => {
	if (!plan) return <></>;
	return (
		<Card className="w-full max-w-md relative">
			{plan?.slug === "3-months" && (
				<span className="bg-gradient-to-r absolute inset-x-0 -top-3 mx-auto flex h-6 w-fit items-center rounded-full from-orange-400 to-amber-200 px-3 py-1 text-xs font-medium text-accent-950 ring-1 ring-inset ring-white/20 ring-offset-1 ring-offset-gray-950/5">
					Popular
				</span>
			)}

			<CardHeader className="mt-8">
				<CardTitle className="text-xl text-center">{plan.name}</CardTitle>
				<div className="flex-column gap-1.5">
					<h1 className="text-center">{plan.price}</h1>
					<p className="font-medium text-xs text-center" font-medium>
						Billed Every {plan.duration_days}
					</p>
				</div>
			</CardHeader>

			<CardContent className="">
				<div className="flex-column gap-4 justify-center items-center">
					<hr className="border-dashed border-red-400" />

					<ul className="list-outside space-y-3 text-sm">
						{plan?.features?.map((item, index) => (
							<motion.li
								key={index}
								initial={{ opacity: 0, x: -5 }}
								animate={{ opacity: 1, x: 0 }}
								transition={{ duration: 0.3, delay: 0.5 + index * 0.05 }}
								className="flex items-center gap-2"
							>
								<CheckIcon className="size-3" />
								{item}
							</motion.li>
						))}
					</ul>

					<CardFooter className="mt-6">
						<Magnetic>
							<CustomButton
								title={isSelected ? "Selected" : "Select"}
								className={cn(
									"w-max rounded-full sm:min-w-[120px]",
									isSelected
										? "bg-secondary text-white [& svg]:fill-white cursor-auto"
										: "hover:bg-accent hover:text-accent-foreground hover:border-accent",
								)}
								onClick={
									isSelected
										? () => {
												showToast("info", "Plan already selected");
											}
										: () => handleSelectPlan(plan)
								}
								variant={
									isLoading?.id === plan.id || isSelected
										? "default"
										: "outline"
								}
								disabled={isLoading?.loading}
								isLoading={isLoading?.id === plan.id}
							/>
						</Magnetic>
					</CardFooter>
				</div>
			</CardContent>
		</Card>
	);
};
