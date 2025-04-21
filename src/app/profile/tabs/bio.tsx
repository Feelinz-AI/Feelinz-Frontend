import { Modal } from "@/components/ui/components/Modal";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import { useMemo, useState } from "react";
import { EditPersonalModal, EditProfileModal } from "./EditForms";
import { calculateAge } from "@/lib";
import { UserType } from "@/types/api";

function Bio({ userProfile }: { userProfile: UserType }) {
	const [openModal, setOpenModal] = useState<
		"edit-profile" | "edit-personal" | false
	>(false);

	const profile = useMemo(
		() => [
			{ label: "First name", value: userProfile.first_name || "Unknown" },
			{ label: "Gender", value: userProfile.gender || "N/A" },
			{
				label: "Age",
				value: userProfile.dob ? calculateAge(userProfile.dob) : "N/A",
			},
			{ label: "Height", value: userProfile.height || "N/A" },
			{ label: "Size", value: userProfile.size || "N/A" },
			{ label: "Faith", value: userProfile.faith || "N/A" },
		],
		[
			userProfile.first_name,
			userProfile.gender,
			userProfile.dob,
			userProfile.height,
			userProfile.size,
			userProfile.faith,
		]
	);

	const bio = useMemo(
		() => [
			{
				label: "Country of residence",
				value: userProfile.country || "N/A",
			},
			{
				label: "State/Province of residence",
				value: userProfile.state || "N/A",
			},
			{ label: "City of residence", value: userProfile.city || "N/A" },
			{
				label: "Occupation",
				value: userProfile.occupation || "N/A",
			},
			{
				label: "Highest level of education",
				value: userProfile.education || "N/A",
			},
		],
		[
			userProfile.country,
			userProfile.state,
			userProfile.city,
			userProfile.occupation,
			userProfile.education,
		]
	);

	const mainItems = useMemo(() => profile.slice(0, -2), [profile]);
	const lastTwoItems = useMemo(() => profile.slice(-2), [profile]);

	return (
		<>
			<div className="flex-column gap-10">
				<ul className="min-[500px]:grid-cols-[repeat(auto-fit,_minmax(280px,_1fr))] grid-cols-1 grid gap-x-4 gap-y-4">
					<li className="w-full pt-3.5 pb-4 px-3 flex-column gap-6 rounded-md border border-border max-w-[350px] mx-auto">
						<div className="row-flex-btwn gap-4">
							<p className="font-medium text-base">Profile</p>
							<p className="link" onClick={() => setOpenModal("edit-profile")}>
								Edit
							</p>
						</div>

						<div className="flex-column gap-3.5">
							<div className="flex-column gap-4">
								{mainItems.map((item, idx) => {
									return (
										<div key={idx} className="flex-column gap-1">
											<Label className="ml-px text-xs tracking-tight">
												{item.label}
											</Label>

											<Input
												name={item.label}
												value={item.value}
												readOnly
												className={"capitalize"}
											/>
										</div>
									);
								})}
							</div>

							<div className="row-flex-btwn gap-4">
								{lastTwoItems.map((item, idx) => (
									<div key={idx} className="flex-column gap-1 w-full">
										<Label className="ml-px text-xs tracking-tight">
											{item.label}
										</Label>
										<Input
											name={item.label}
											value={item.value}
											readOnly
											className="capitalize"
										/>
									</div>
								))}
							</div>
						</div>
					</li>

					<li className="w-full pt-3.5 pb-4 px-3 flex-column gap-6 rounded-md border border-border max-w-[350px] mx-auto">
						<div className="row-flex-btwn gap-4">
							<p className="font-medium text-base">Personal</p>
							<p className="link" onClick={() => setOpenModal("edit-personal")}>
								Edit
							</p>
						</div>

						<div className="flex-column gap-3.5">
							<div className="flex-column gap-4">
								{bio.map((item, idx) => {
									return (
										<div key={idx} className="flex-column gap-1">
											<Label className="ml-px text-xs tracking-tight">
												{item.label}
											</Label>

											<Input
												name={item.label}
												value={item.value}
												readOnly
												className={"capitalize"}
											/>
										</div>
									);
								})}
							</div>
						</div>
					</li>
				</ul>
			</div>

			{openModal && (
				<Modal
					openModal={openModal === "edit-profile"}
					setOpenModal={() => setOpenModal(false)}
					modalStyles="max-w-[420px]"
				>
					<EditProfileModal
						profile={userProfile}
						closeModal={() => setOpenModal(false)}
					/>
				</Modal>
			)}

			{openModal && (
				<Modal
					openModal={openModal === "edit-personal"}
					setOpenModal={() => setOpenModal(false)}
					modalStyles="max-w-[420px]"
				>
					<EditPersonalModal
						profile={userProfile}
						closeModal={() => setOpenModal(false)}
					/>
				</Modal>
			)}
		</>
	);
}

export default Bio;
