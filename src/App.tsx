import { BrowserRouter as Router, useNavigate } from "react-router-dom";
import AuthProvider from "./context/AuthContext";
import AppRouter from "./routes/AppRouter";
import GlobalProvider from "./providers/GlobalProvider";

import "@/styles/globals.css";
import "@/styles/index.css";
import "@/styles/utils.css";
import UserLocationProvider from "./context/LocationContext";

const AppWrapper = () => {
	const navigate = useNavigate();

	return (
		<AuthProvider navigate={navigate}>
			<UserLocationProvider>
				<GlobalProvider>
					<AppRouter />
				</GlobalProvider>
			</UserLocationProvider>
		</AuthProvider>
	);
};

function App() {
	return (
		<Router>
			<AppWrapper />
		</Router>
	);
}

export default App;
