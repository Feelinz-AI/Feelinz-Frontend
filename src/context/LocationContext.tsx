import {
	createContext,
	PropsWithChildren,
	useContext,
	useEffect,
	useState,
} from "react";
import { Country, State, City } from "country-state-city";
import { ICountry, IState, ICity } from "country-state-city";

type UserLocationContextType = {
	countries: ICountry[];
	states: IState[];
	cities: ICity[];
	handleCountryChange: (country: ICountry) => void;
	handleStateChange: (country: ICountry, state: IState) => void;
};

const UserLocationContext = createContext<UserLocationContextType | undefined>(
	undefined
);

export default function UserLocationProvider({
	children,
	...props
}: PropsWithChildren) {
	const [countries, setCountries] = useState<ICountry[]>(
		Country.getAllCountries()
	);
	const [states, setStates] = useState<IState[]>([]);
	const [cities, setCities] = useState<ICity[]>([]);

	useEffect(() => {
		if (countries.length === 0) {
			setCountries(Country.getAllCountries());
		}
	}, [countries]);

	const handleCountryChange = (country: ICountry) => {
		setStates(State.getStatesOfCountry(country.isoCode));
		setCities([]);
	};

	const handleStateChange = (country: ICountry, state: IState) => {
		setCities(City.getCitiesOfState(country?.isoCode, state?.isoCode));
	};

	return (
		<UserLocationContext.Provider
			value={{
				countries,
				states,
				cities,
				handleCountryChange,
				handleStateChange,
			}}
			{...props}
		>
			{children}
		</UserLocationContext.Provider>
	);
}

export function useUserLocation() {
	const context = useContext(UserLocationContext);

	if (!context) {
		console.log("useUserLocation must be used within an UserLocationProvider");
	}

	return context as UserLocationContextType;
}
