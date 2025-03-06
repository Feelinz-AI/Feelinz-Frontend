import { Route, Routes } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";

import AuthProtectedRoute from "./AuthProtectedRoute";
import LayoutProvider from "@/providers/LayoutProvider";
import NotFound from "@/layouts/NotFound";

import AuthLayout from "@/layouts/AuthLayout";
import SignIn from "@/app/(auth)/signin/page";
import SignUp from "@/app/(auth)/signup/page";
import VerifyOTP from "@/app/(auth)/verify/page";
import ForgotPassword from "@/app/(auth)/forgot-password/page";
import UserInfo from "@/app/(auth)/user-info/page";
import PhotoUpload from "@/app/(auth)/user-info/verify-photo";

import Home from "@/app/home/page";
import DashboardLayout from "../layouts/DashboardLayout";
import Explore from "@/app/explore/page";
import PostDetails from "@/app/explore/details";
import Profile from "@/app/profile/page";
import ChatPage from "@/app/chats/page";
import Notifications from "@/app/notifications/page";
import Friends from "@/app/friends/page";
import Bookmarks from "@/app/bookmarks/page";
import Settings from "@/app/_components/settings";

const AppRouter = () => {
	return (
		<>
			{/* <ScrollToTop /> */}
			<HelmetProvider>
				<Routes>
					<Route element={<LayoutProvider />}>
						<Route path="*" element={<NotFound />} />

						<Route
							element={
								<AuthProtectedRoute>
									<AuthLayout />
								</AuthProtectedRoute>
							}
						>
							<Route path="/signin" element={<SignIn />} />
							<Route path="/signup" element={<SignUp />} />
							<Route path="/verify-otp" element={<VerifyOTP />} />
							<Route path="/user-info" element={<UserInfo />} />
							<Route path="/verify-photo" element={<PhotoUpload />} />
							<Route path="/recover-password" element={<ForgotPassword />} />
						</Route>

						{/* <Route element={<ProtectedRoute></ProtectedRoute>}></Route> */}
						<Route element={<DashboardLayout />}>
							<Route index element={<Home />} />
							<Route path="/explore" element={<Explore />} />
							<Route path="/explore/:id" element={<PostDetails />} />
							<Route path="/chat" element={<ChatPage />} />
							<Route path="/notifications" element={<Notifications />} />
							<Route path="/friends" element={<Friends />} />
							<Route path="/bookmarks" element={<Bookmarks />} />
							<Route path="/settings" element={<Settings />} />
							<Route path="/profile">
								<Route index element={<Profile />} />
								<Route path="*" element={<Profile />} />
							</Route>
						</Route>
					</Route>
				</Routes>
			</HelmetProvider>
		</>
	);
};

export default AppRouter;
