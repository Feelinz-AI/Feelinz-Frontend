import CustomButton from "@/components/reuseables/CustomButton";
import CustomIcon from "@/components/reuseables/CustomIcon";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { InfoIcon } from "@/constants/icons";

function Subscription() {
	return (
		<div className="flex-column gap-6 md:gap-12 page-container">
			<div className="row-flex-btwn gap-4 flex-wrap">
				<div className="row-flex-start gap-3.5">
					<div className="border border-border shadow-md rounded-sm px-4 py-2.5">
						<p className="text-secondary font-semibold tracking-wide">
							Expires in 116 days
						</p>
					</div>

					{true && (
						<button
							onClick={() => null}
							className="text-secondary font-semibold"
						>
							Cancel Subscription
						</button>
					)}
				</div>

				<div className="rounded-lg py-2.5 px-3.5 border border-border bg-card text-foreground shadow-sm row-flex-btwn gap-4">
					<p className="font-semibold">Auto-Renew</p>

					<Switch id="auto-renew" />
				</div>
			</div>

			<div className="flex-column items-center mt-8">
				<Card className="w-full max-w-md">
					<CardHeader className="row-flex-btwn">
						<CardTitle className="text-xl font-semibold">Basic Plan</CardTitle>

						<Button className="w-max">
							<CustomIcon icon={InfoIcon} className="size-10" />
						</Button>
					</CardHeader>

					<CardContent className="row-flex mt-6 mb-8">
						<div className="flex-column gap-6 justify-center items-center">
							<h2 className="font-semibold">Termly</h2>

							<div className="flex-column gap-1.5">
								<h1 className="">₦5,000</h1>
								<p className="text-xs text-center font-light">
									Billed Every $ months
								</p>
							</div>

							<p className="font-medium text-lg" font-medium>
								₦553 Daily
							</p>

							<CustomButton
								title="Selected"
								className="w-max rounded-full mt-4"
								onClick={() => null}
								variant={"outline"}
							/>
						</div>
					</CardContent>
				</Card>
			</div>
		</div>
	);
}

export default Subscription;
