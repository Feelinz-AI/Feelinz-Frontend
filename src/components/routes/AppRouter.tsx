import { Navigate, Route, Routes } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";

import AuthProtectedRoute from "./AuthProtectedRoute";
import LayoutProvider from "@/components/providers/LayoutProvider";
import NotFound from "@/components/layouts/NotFound";

import AuthLayout from "@/components/layouts/AuthLayout";
import SignIn from "@/app/(auth)/signin/page";
import SignUp from "@/app/(auth)/signup/page";
import VerifyOTP from "@/app/(auth)/verify-otp/page";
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
import Settings from "@/app/settings/page";
import UpdatePassword from "@/app/(auth)/forgot-password/update-password";
import VerifyPin from "@/app/(auth)/forgot-password/verify-pin";
import GoogleCallback from "@/app/(auth)/google-callback/page";
import ProtectedRoute from "./ProtectedRoute";
import withPaymentCallback from "@/hocs/withPaymentCallback";

const CheckPaymentStatus = withPaymentCallback();

const AppRouter = () => {
	return (
		<>
			{/* <ScrollToTop /> */}
			<HelmetProvider>
				<Routes>
					<Route element={<LayoutProvider />}>
						<Route path="*" element={<NotFound />} />
						<Route
							path="/auth/google/callback"
							element={<GoogleCallback />}
						/>
						<Route
							path="/payment/*"
							element={
								<AuthProtectedRoute>
									<CheckPaymentStatus />
								</AuthProtectedRoute>
							}
						/>

						<Route
							element={
								<AuthProtectedRoute>
									<AuthLayout />
								</AuthProtectedRoute>
							}
						>
							<Route index element={<Navigate to="/signup" replace />} />
							<Route path="/signin" element={<SignIn />} />
							<Route path="/signup" element={<SignUp />} />
							<Route path="/verify-otp" element={<VerifyOTP />} />
							<Route path="/verify-pin" element={<VerifyPin />} />
							<Route path="/recover-password" element={<ForgotPassword />} />
							<Route path="/update-password" element={<UpdatePassword />} />

							<Route path="/user-info" element={<UserInfo />} />
							<Route path="/verify-photo" element={<PhotoUpload />} />
						</Route>

						<Route
							element={
								<ProtectedRoute>
									<DashboardLayout />
								</ProtectedRoute>
							}
						>
							<Route path="/" element={<Navigate to="/explore" replace />} />
							<Route path="/home" element={<Home />} />
							<Route path="/explore">
								<Route index element={<Explore />} />
								<Route path=":id" element={<PostDetails />} />
							</Route>
							<Route path="/chat">
								<Route index element={<ChatPage />} />
								<Route path=":chat_id/*" element={<ChatPage />} />
							</Route>
							<Route path="/profile">
								<Route index element={<Profile />} />
								<Route path="public" element={<Profile />} />
								<Route path=":user_id" element={<Profile />} />
								<Route path=":user_id/:chat_id" element={<Profile />} />
								<Route path=":user_id/:chat_id/*" element={<Profile />} />
							</Route>
							<Route path="/settings" element={<Settings />} />
							<Route path="/notifications" element={<Notifications />} />
							<Route path="/friends" element={<Friends />} />
							<Route path="/bookmarks" element={<Bookmarks />} />
							{/* <Route path="/subscription" element={<Subscription />} /> */}
						</Route>
					</Route>
				</Routes>
			</HelmetProvider>
		</>
	);
};

export default AppRouter;
