import { useEffect, useState } from "react";
import { useCheckSessionStatus } from "@/server/actions/home/useHome";
import { setCurrentHomeScreen } from "@/redux/features/appSlice";
import { useAppDispatch, useAppSelector } from "@/types";
import ReadyState from "./Ready";
import FabulousFive from "./FabulousFive";
import CountdownToNextSession from "./CountdownToNextSession";
import FallbackLoader from "@/components/fallback/FallbackLoader";
import { useGetUserPreference } from "@/server/actions/utils/useUtils";
import { ICountry, IState } from "country-state-city";
import { useUserLocation } from "@/context/LocationContext";
import DropdownActions, {
	PartnerPreferences,
} from "../_components/dropdown-actions";
import { cn } from "@/lib/utils";

function Home() {
	const { mutateAsync: checkSessionStatus, isPending: isCheckingSession } =
		useCheckSessionStatus();
	const { currentHomeScreen } = useAppSelector((state) => state.appState);
	const dispatch = useAppDispatch();

	const [openModal, setOpenModal] = useState<
		"take-break" | "preference" | "confirm" | false
	>(false);

	const { data: userPreference } = useGetUserPreference();
	const { countries, states, cities, handleCountryChange, handleStateChange } =
		useUserLocation();

	const [selectedCountry, setSelectedCountry] = useState<ICountry | null>(null);
	const [selectedState, setSelectedState] = useState<IState | null>(null);

	// Check session status on mount
	useEffect(() => {
		const checkSession = async () => {
			try {
				const status = await checkSessionStatus();
				const newState =
					status === "active" ? "picks" : status === "ready" ? "ready" : "new";
				dispatch(setCurrentHomeScreen(newState));
			} catch (error) {
				console.error("Session check failed:", error);
				dispatch(setCurrentHomeScreen("new"));
			}
		};
		checkSession();
	}, [checkSessionStatus, dispatch]);

	useEffect(() => {
		const lastVisit = localStorage.getItem("lastVisit");
		const today = new Date().toDateString();
		if (!lastVisit || lastVisit !== today) {
			dispatch(setCurrentHomeScreen("ready"));
			localStorage.setItem("lastVisit", today);
		}
	}, [dispatch]);

	useEffect(() => {
		if (!userPreference || selectedCountry || selectedState) return;
		try {
			const country =
				countries.find((c) => c.name === userPreference.country) || null;
			const state = states.find((s) => s.name === userPreference.state) || null;

			setSelectedCountry(country);
			setSelectedState(state);

			if (country) handleCountryChange(country);
			if (country && state) handleStateChange(country, state);
		} catch (error: any) {
			console.log("Error", error);
		}
	}, [
		userPreference,
		selectedCountry,
		selectedState,
		countries,
		states,
		handleCountryChange,
		handleStateChange,
	]);

	if (isCheckingSession)
		return (
			<div className="loader-full">
				<FallbackLoader />
			</div>
		);
	console.log("HOME USER PREF", userPreference);
	return (
		<>
			<div
				className={cn("p-3 block", { hidden: currentHomeScreen === "picks" })}
			>
				<DropdownActions openModal={openModal} setOpenModal={setOpenModal}>
					<PartnerPreferences
						userPreference={userPreference}
						cities={cities}
						countries={countries}
						states={states}
						selectedCountry={selectedCountry}
						selectedState={selectedState}
						setSelectedCountry={setSelectedCountry}
						setSelectedState={setSelectedState}
						handleCountryChange={handleCountryChange}
						handleStateChange={handleStateChange}
						closeModal={() => setOpenModal(false)}
					/>
				</DropdownActions>
			</div>

			{currentHomeScreen === "ready" && <ReadyState />}
			{currentHomeScreen === "picks" && <FabulousFive />}
			{currentHomeScreen === "new" && <CountdownToNextSession />}
		</>
	);
}

export default Home;
