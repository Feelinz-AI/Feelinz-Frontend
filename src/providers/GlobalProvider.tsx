import { Provider } from "react-redux";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { HelmetProvider } from "react-helmet-async";
import store, { persistor } from "@/redux/store";
import { PersistGate } from "redux-persist/lib/integration/react";
import FallbackLoader from "@/components/fallback/FallbackLoader";

import { ThemeProvider } from "@/context/ThemeContext";
import { TimerProvider } from "@/context/TimerContext";

const queryClient = new QueryClient({
	defaultOptions: {
		queries: {
			staleTime: 2 * 60 * 1000, // 2 minutes
			retry: 2,
		},
	},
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
					<TimerProvider>
						<Provider store={store}>
							<PersistGate
								loading={
									<div className="loader-full">
										<FallbackLoader loading />
									</div>
								}
								persistor={persistor}
							>
								{children}
							</PersistGate>
						</Provider>
					</TimerProvider>
				</ThemeProvider>
			</HelmetProvider>
		</QueryClientProvider>
	);
}

export default GlobalProvider;
