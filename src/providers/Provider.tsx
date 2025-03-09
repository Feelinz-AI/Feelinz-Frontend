import { Provider } from "react-redux";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { HelmetProvider } from "react-helmet-async";
import store from "@/redux/store";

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
				<Provider store={store}>{children}</Provider>
			</HelmetProvider>
		</QueryClientProvider>
	);
}

export default GlobalProvider;
