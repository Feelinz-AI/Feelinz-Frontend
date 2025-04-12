import { Provider } from "react-redux";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { HelmetProvider } from "react-helmet-async";
import store, { persistor } from "@/redux/store";
import { PersistGate } from "redux-persist/lib/integration/react";
import FallbackLoader from "@/components/fallback/FallbackLoader";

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
			</HelmetProvider>
		</QueryClientProvider>
	);
}

export default GlobalProvider;
