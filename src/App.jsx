import React from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import Admin from "./pages/Admin";
import Analytics from "./pages/Analytics";
import CV from "./pages/CV";
import Student from "./pages/Student";
import Tracker from "./pages/Tracker";
import Auth from "./pages/Auth";
import VerifyEmail from "./pages/VerifyEmail";
import ChatForum from "./pages/ChatForum";

// Protected Route Component
const ProtectedRoute = ({ children, allowedRoles }) => {
  const token = localStorage.getItem("authToken");
  const userStr = localStorage.getItem("user");

  if (!token || !userStr) return <Navigate to="/auth" replace />;

  try {
    const user = JSON.parse(userStr);

    // role mismatch (forbidden user trying to enter someone else's dashboard)
    if (allowedRoles && !allowedRoles.includes(user.role)) {
      if (user.role === "admin" || user.role === "moderator") {
        return <Navigate to="/admin" replace />;
      }
      return <Navigate to="/student" replace />;
    }

    return children;
  } catch {
    localStorage.removeItem("authToken");
    localStorage.removeItem("user");
    return <Navigate to="/auth" replace />;
  }
};

// Homepage Auto Redirect Component
const RedirectByRole = () => {
  const token = localStorage.getItem("authToken");
  const userStr = localStorage.getItem("user");

  // Not logged in → go to login page
  if (!token || !userStr) return <Navigate to="/auth" replace />;

  try {
    const user = JSON.parse(userStr);

    if (user.role === "admin" || user.role === "moderator") {
      return <Navigate to="/admin" replace />;
    }

    return <Navigate to="/student" replace />;
  } catch {
    return <Navigate to="/auth" replace />;
  }
};

function App() {
  return (
    <Router>
      <Routes>
        {/* Auto redirect based on role */}
        <Route path="/" element={<RedirectByRole />} />

        {/* Public Routes */}
        <Route path="/auth" element={<Auth />} />
        <Route path="/verify-email/:token" element={<VerifyEmail />} />
        <Route path="/chat-forum" element={<ChatForum />} />

        {/* Admin Routes */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles={["admin", "moderator"]}>
              <Admin />
            </ProtectedRoute>
          }
        />
        <Route
          path="/analytics"
          element={
            <ProtectedRoute allowedRoles={["admin", "moderator"]}>
              <Analytics />
            </ProtectedRoute>
          }
        />

        {/* Student Routes */}
        <Route
          path="/cv"
          element={
            <ProtectedRoute allowedRoles={["student", "user"]}>
              <CV />
            </ProtectedRoute>
          }
        />
        <Route
          path="/student"
          element={
            <ProtectedRoute allowedRoles={["student", "user"]}>
              <Student />
            </ProtectedRoute>
          }
        />
        <Route
          path="/tracker"
          element={
            <ProtectedRoute allowedRoles={["student", "user"]}>
              <Tracker />
            </ProtectedRoute>
          }
        />
      </Routes>
    </Router>
  );
}

export default App;
