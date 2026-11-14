import { Provider } from "react-redux";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { HelmetProvider } from "react-helmet-async";
import { PersistGate } from "redux-persist/lib/integration/react";
import { ThemeProvider } from "@/context/ThemeContext";
import store, { persistor } from "@/redux/store";
import FallbackLoader from "@/components/fallback/FallbackLoader";

const queryClient = new QueryClient({
	defaultOptions: {
		queries: {
			retry: 1,
			refetchOnWindowFocus: false,
			refetchOnMount: true,
			refetchOnReconnect: true,
			retryDelay: 300,
			staleTime: 1000 * 60 * 5, // 5 minutes
			gcTime: 1000 * 60 * 10, // 10 minutes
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
				</ThemeProvider>
			</HelmetProvider>
		</QueryClientProvider>
	);
}

export default GlobalProvider;
