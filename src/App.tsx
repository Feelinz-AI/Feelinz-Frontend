import { BrowserRouter as Router, useNavigate } from "react-router-dom";
import AuthProvider from "./context/AuthContext";
import AppRouter from "./routes/AppRouter";

import "@/styles/globals.css";
import "@/styles/index.css";
import "@/styles/utils.css";
import GlobalProvider from "./providers/Provider";

const AppWrapper = () => {
	const navigate = useNavigate();

	return (
		<AuthProvider navigate={navigate}>
			<GlobalProvider>
				<AppRouter />
			</GlobalProvider>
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
