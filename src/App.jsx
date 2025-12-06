import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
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
  const token = localStorage.getItem('authToken');
  const userStr = localStorage.getItem('user');
  
  if (!token || !userStr) {
    return <Navigate to="/auth" replace />;
  }

  try {
    const user = JSON.parse(userStr);
    
    if (allowedRoles && !allowedRoles.includes(user.role)) {
      // Redirect to appropriate dashboard based on role
      if (user.role === 'admin' || user.role === 'moderator') {
        return <Navigate to="/admin" replace />;
      } else {
        return <Navigate to="/student" replace />;
      }
    }

    return children;
  } catch (error) {
    // If user data is corrupted, clear auth and redirect
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
    return <Navigate to="/auth" replace />;
  }
};

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

// Component to conditionally render Navbar
function AppContent() {
  const location = useLocation();
  const isHomePage = location.pathname === '/home' || location.pathname === '/';

  return (
    <>
      {/* Show Navbar only on home page */}
      {isHomePage && <Navbar />}
      
      <Routes>
        {/* Public Routes */}
        {/* <Route path="/" element={<Home />} /> */}
        <Route path="/" element={<Auth />}/>
        <Route path="/auth" element={<Auth />} />
        <Route path="/verify-email/:token" element={<VerifyEmail />} />
        {/* <Route path="/" element={<Navigate to="/home" />} /> */}

        <Route path="/chat-forum" element={<ChatForum />} />


        {/* Admin Routes - Only for Admin & Moderator */}
        <Route path="/admin" element={
          <ProtectedRoute allowedRoles={['admin', 'moderator']}>
            <Admin />
          </ProtectedRoute>
        } />
        <Route path="/analytics" element={
          <ProtectedRoute allowedRoles={['admin', 'moderator']}>
            <Analytics />
          </ProtectedRoute>
        } />

        {/* Student Routes - Accessible by Students & Users */}
        <Route path="/cv" element={
          <ProtectedRoute allowedRoles={['student', 'user']}>
            <CV />
          </ProtectedRoute>
        } />
        <Route path="/student" element={
          <ProtectedRoute allowedRoles={['student', 'user']}>
            <Student />
          </ProtectedRoute>
        } />
        <Route path="/tracker" element={
          <ProtectedRoute allowedRoles={['student', 'user']}>
            <Tracker />
          </ProtectedRoute>
        } />
      </Routes>
    </>
  );
}

export default App;