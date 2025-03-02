import { BrowserRouter as Router, useNavigate } from "react-router-dom";
import { Provider } from "react-redux";
import AuthProvider from "./context/AuthContext";
import AppRouter from "./routes/AppRouter";
import store from "@/redux/store";

import "@/styles/globals.css";
import "@/styles/index.css";
import "@/styles/utils.css";

const AppWrapper = () => {
	const navigate = useNavigate();

	return (
		<AuthProvider navigate={navigate}>
			<Provider store={store}>
				<AppRouter />
			</Provider>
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
