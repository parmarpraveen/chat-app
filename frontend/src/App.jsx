import { Navigate, Route, Routes } from "react-router-dom";
import CallPage from "./pages/CallPage";
import ChatPage from "./pages/ChatPage";
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import NotificationPage from "./pages/NotificationPage";
import OnBoardPage from "./pages/OnBoardPage";
import SignUpPage from "./pages/SignUpPage";

import { Toaster } from "react-hot-toast";
import PageLoader from "./components/PageLoader";
import useAuthUser from "./hooks/useAuthUser";
import Layout from "./components/Layout";
import useThemeStore from "./hooks/useThemeStore";
import { SocketProvider } from "./context/SocketContext";

function App() {
  const { authUser, isLoading, error } = useAuthUser();
  const isAuthenticated = Boolean(authUser);
  const isOnboarded = authUser?.isOnBoarded;
  const { theme } = useThemeStore();

  if (isLoading) return <PageLoader />;
  return (
    <SocketProvider authUser={authUser}>
      <div className="h-screen bg-base-300" data-theme={theme}>

      {error && (
        <div className="alert alert-error">
          <span>
            {error.response?.data?.message ||
              "An error occurred while fetching user data."}
          </span>
        </div>
      )}
      <Routes>
        <Route
          path="/"
          element={(  isAuthenticated && isOnboarded)? (<Layout showSidebar={true}><HomePage /></Layout>) : <Navigate to={isAuthenticated ? "/onboard" : "/login"} />}
        />
        <Route
          path="/login"
          element={!isAuthenticated ? <LoginPage /> : <Navigate to={isOnboarded ? "/" : "/onboard"} />}
        />
        <Route
          path="/signup"
          element={!isAuthenticated ? <SignUpPage /> : <Navigate to={isOnboarded ? "/" : "/onboard"} />}
        />
        <Route
          path="/onboard"
          element={isAuthenticated ? (!isOnboarded ? <OnBoardPage /> : <Navigate to="/" />) : <Navigate to="/login" />}
        />
        <Route
          path="/chat/:id"
          element={isAuthenticated && isOnboarded ? <Layout showSidebar={true}><ChatPage /></Layout> : <Navigate to={!isAuthenticated ? "/login" : "/onboard"} />}
        />
        <Route
          path="/call"
          element={isAuthenticated && isOnboarded ? <Layout showSidebar={true}><CallPage /></Layout> : <Navigate to={!isAuthenticated ? "/login" : "/onboard"} />}
        />
        <Route
          path="/notifications"
          element={
            isAuthenticated && isOnboarded ? <Layout showSidebar={true}><NotificationPage /></Layout> : <Navigate to={!isAuthenticated ? "/login" : "/onboard"} />
          }
        />
      </Routes>
      <Toaster />
      </div>
    </SocketProvider>
  );
}

export default App;
