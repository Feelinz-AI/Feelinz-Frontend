import { Provider } from "react-redux";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { HelmetProvider } from "react-helmet-async";
import store, { persistor } from "@/redux/store";
import { PersistGate } from "redux-persist/lib/integration/react";
import FallbackLoader from "@/components/fallback/FallbackLoader";

import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { ThemeProvider } from "@/context/ThemeContext";

const queryClient = new QueryClient({
	defaultOptions: {},
});

function GlobalProvider({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	return (
		<QueryClientProvider client={queryClient}>
			<HelmetProvider>
				<ThemeProvider>
					<Provider store={store}>
						<PersistGate
							loading={
								<div className="loader-full">
									<FallbackLoader loading />
								</div>
							}
							persistor={persistor}
						>
							<LocalizationProvider dateAdapter={AdapterDayjs}>
								{children}
							</LocalizationProvider>
						</PersistGate>
					</Provider>
				</ThemeProvider>
			</HelmetProvider>
		</QueryClientProvider>
	);
}

export default GlobalProvider;
