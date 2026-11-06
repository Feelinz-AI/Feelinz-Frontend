import { Modal } from "@/components/ui/components/Modal";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useNavigate } from "react-router-dom";

import { useMemo } from "react";
import { parseAsStringLiteral, useQueryState } from "nuqs";
import { EditProfileModal } from "./EditForms";
import { calculateAge } from "@/lib";

const MODAL_STATES = ["edit-profile"] as const;
export type ModalStateType = (typeof MODAL_STATES)[number];
function Bio({ userProfile }: { userProfile: UserType }) {
	const navigate = useNavigate();
	const [modalParam, setModalParam] = useQueryState(
		"modal",
		parseAsStringLiteral(MODAL_STATES).withOptions({ shallow: true }),
	);

	const profile = useMemo(
		() => [
			{ label: "First name", value: userProfile.first_name || "Unknown" },
			{ label: "Gender", value: userProfile.gender || "N/A" },
			{
				label: "Age",
				value: userProfile.dob ? calculateAge(userProfile.dob) : "N/A",
			},
			{
				label: "Country of residence",
				value: userProfile.country || "N/A",
			},
			{
				label: "State/Province of residence",
				value: userProfile.state || "N/A",
			},
			{
				label: "Occupation",
				value: userProfile.occupation || "N/A",
			},
			{ label: "Faith", value: userProfile.faith || "N/A" },
		],
		[userProfile],
	);

	// const lastTwoItems = useMemo(() => profile.slice(-4), [profile]);

	return (
		<>
			<div className="flex-column gap-10">
				<ul className="min-[500px]:grid-cols-[repeat(auto-fit,_minmax(280px,_1fr))] grid-cols-1 grid gap-x-4 gap-y-4">
					<li className="w-full pt-3.5 pb-4 px-3 flex-column gap-6 rounded-md border border-border max-w-[550px] mx-auto">
						<div className="row-flex !justify-end gap-4">
							<p
								className="link text-end"
								onClick={() => navigate("/profile?view=public")}
							>
								View Public Profile
							</p>
							<p
								className="link text-end"
								onClick={() => setModalParam("edit-profile")}
							>
								Edit Profile
							</p>
						</div>

						<div className="flex-column gap-3.5">
							<div className="flex-column min-[500px]:grid grid-cols-2 gap-y-4 gap-x-8">
								{profile.map((item, idx) => {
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

			{modalParam === "edit-profile" && (
				<Modal
					openModal={modalParam === "edit-profile"}
					setOpenModal={() => setModalParam(null)}
					modalStyles="max-w-[420px] max-md:!max-h-[590px]"
				>
					<EditProfileModal
						profile={userProfile}
						closeModal={() => setModalParam(null)}
					/>
				</Modal>
			)}
		</>
	);
}

export default Bio;
