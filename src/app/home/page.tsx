import { useEffect, useRef, useState } from "react";
import { useCheckSessionStatus } from "@/server/actions/home/useHome";
import { setCurrentHomeScreen } from "@/redux/features/appSlice";
import { useAppDispatch, useAppSelector } from "@/types";
import { ICity, ICountry, IState } from "country-state-city";
import { useUserLocation } from "@/context/LocationContext";
import DropdownActions, {
	PartnerPreferences,
} from "../_components/dropdown-actions";
import { cn } from "@/lib/utils";
import { useGetUserPreference } from "@/server/actions/utils/useUtils";
import ReadyState from "./Ready";
import FabulousFive from "./FabulousFive";
import CountdownToNextSession from "./CountdownToNextSession";
import FallbackLoader from "@/components/fallback/FallbackLoader";
import withActiveStatusProtection from "@/hocs/withActiveStatusProtection";

function Home() {
	const { mutateAsync: checkSessionStatus, isPending: isCheckingSession } =
		useCheckSessionStatus();
	const { currentHomeScreen } = useAppSelector((state) => state.appState);
	const dispatch = useAppDispatch();
	const isLoadingRef = useRef(true);

	useEffect(() => {
		localStorage.setItem("currentSessionState", currentHomeScreen);
	}, [currentHomeScreen]);

	const [openModal, setOpenModal] = useState<
		"take-break" | "preference" | "confirm" | false
	>(false);

	const { data: userPreference } = useGetUserPreference();
	const { countries, states, cities, handleCountryChange, handleStateChange } =
		useUserLocation();

	const [selectedCountry, setSelectedCountry] = useState<ICountry | null>(null);
	const [selectedState, setSelectedState] = useState<IState | null>(null);
	const [selectedCity, setSelectedCity] = useState<ICity | null>(null);

	// Check session status on mount
	useEffect(() => {
		const checkSession = async () => {
			try {
				const res = await checkSessionStatus();

				if (res?.status !== 200)
					throw new Error(res?.message || "Something went wrong");
				const sessionStatus = res?.data?.status;

				const newState =
					sessionStatus === "active"
						? "active"
						: sessionStatus === "ready"
						? "ready"
						: "expired";
				dispatch(setCurrentHomeScreen(newState));
				isLoadingRef.current = false;
			} catch (error) {
				console.error("Session check failed:", error);
				dispatch(setCurrentHomeScreen("new"));
			}
		};

		checkSession();
		const timer = setInterval(() => checkSession(), 30000); // Check every 30 seconds

		return () => clearInterval(timer);
	}, [checkSessionStatus, dispatch]);

	useEffect(() => {
		// Initialize to "ready" for first daily visit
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
			const city = cities.find((s) => s.name === userPreference.city) || null;

			setSelectedCountry(country);
			setSelectedState(state);
			setSelectedCity(city);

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
		cities,
		handleCountryChange,
		handleStateChange,
	]);

	if (isCheckingSession && isLoadingRef.current)
		return (
			<div className="loader-full">
				<FallbackLoader />
			</div>
		);
	return (
		<>
			<div
				className={cn("p-3 block", { hidden: currentHomeScreen === "active" })}
			>
				<DropdownActions openModal={openModal} setOpenModal={setOpenModal}>
					<PartnerPreferences
						userPreference={userPreference}
						cities={cities}
						countries={countries}
						states={states}
						selectedCountry={selectedCountry}
						selectedState={selectedState}
						selectedCity={selectedCity}
						setSelectedCountry={setSelectedCountry}
						setSelectedState={setSelectedState}
						setSelectedCity={setSelectedCity}
						handleCountryChange={handleCountryChange}
						handleStateChange={handleStateChange}
						closeModal={() => setOpenModal(false)}
					/>
				</DropdownActions>
			</div>

			{currentHomeScreen === "ready" && <ReadyState />}
			{currentHomeScreen === "active" && <FabulousFive />}
			{currentHomeScreen === "expired" && <CountdownToNextSession />}
		</>
	);
}

export default withActiveStatusProtection(Home);
