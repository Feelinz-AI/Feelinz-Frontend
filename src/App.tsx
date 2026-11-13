import { BrowserRouter as Router, useNavigate } from "react-router-dom";
import { NuqsAdapter } from "nuqs/adapters/react-router/v7";
import AuthProvider from "./context/AuthContext";
import AppRouter from "./components/routes/AppRouter";
import GlobalProvider from "./components/providers/GlobalProvider";
import UserLocationProvider from "./context/LocationContext";
import ErrorBoundary from "./components/fallback/ErrorBoundary";

import "@/styles/globals.css";
import "@/styles/index.css";
import "@/styles/utils.css";

const AppWrapper = () => {
	const navigate = useNavigate();

	return (
		<GlobalProvider>
			<AuthProvider navigate={navigate}>
				<UserLocationProvider>
					<AppRouter />
				</UserLocationProvider>
			</AuthProvider>
		</GlobalProvider>
	);
};

function App() {
	return (
		<Router>
			<NuqsAdapter>
				<ErrorBoundary fullScreen>
					<AppWrapper />
				</ErrorBoundary>
			</NuqsAdapter>
		</Router>
	);
}

export default App;
