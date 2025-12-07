// src/components/DashboardLayout.jsx
import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import {
  Home,
  FileText,
  GraduationCap,
  Target,
  MessageSquare,
  User,
  LogOut,
  Menu,
  X,
  Bell,
  Settings,
  ChevronRight,
  Sparkles,
  BarChart3,
  Shield,
  Search,
  CheckCircle,
} from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("authToken");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default function DashboardLayout({ children, activeSection }) {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const studentNavItems = [
    { key: "home", label: "Home", icon: Home, path: "/dashboard" },
    { key: "resume", label: "Resume Builder", icon: FileText, path: "/dashboard/resume" },
    { key: "student-hub", label: "Student Hub", icon: GraduationCap, path: "/dashboard/student-hub" },
    { key: "tracker", label: "Application Tracker", icon: Target, path: "/dashboard/tracker" },
    { key: "chat-forum", label: "Chat Forum", icon: MessageSquare, path: "/dashboard/chat-forum" },
    { key: "profile", label: "My Profile", icon: User, path: "/dashboard/profile" },
  ];

  const adminNavItems = [
    { key: "analytics", label: "Analytics", icon: BarChart3, path: "/dashboard/analytics" },
    { key: "admin", label: "Admin Panel", icon: Shield, path: "/dashboard/admin" },
  ];

  useEffect(() => {
    fetchUserData();
  }, []);

  const fetchUserData = async () => {
    try {
      const token = localStorage.getItem("authToken");
      if (!token) {
        navigate("/auth");
        return;
      }

      const response = await api.get("/auth/me");
      if (response.data.success) {
        setUser(response.data.data);
      }
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.clear();
        navigate("/auth");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await api.post("/auth/logout");
    } catch (err) {
      console.error("Logout error:", err);
    } finally {
      localStorage.clear();
      navigate("/auth");
    }
  };

  const getNavItems = () => {
    if (user?.role === "admin" || user?.role === "moderator") {
      return [...studentNavItems, ...adminNavItems];
    }
    return studentNavItems;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-violet-50 flex items-center justify-center">
        <div className="w-16 h-16 border-4 border-purple-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-violet-50">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&display=swap');
        
        .sidebar-item {
          transition: all 0.2s ease;
        }
        .sidebar-item:hover {
          background: rgba(124, 58, 237, 0.08);
          transform: translateX(4px);
        }
        .sidebar-item.active {
          background: linear-gradient(135deg, #7c3aed 0%, #a855f7 100%);
          box-shadow: 0 4px 12px rgba(124, 58, 237, 0.3);
        }
      `}</style>

      {/* Mobile Overlay */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-0 h-full bg-white border-r border-gray-200 z-50 shadow-xl transition-all duration-300 ${
          sidebarOpen ? "w-64" : "w-20"
        } ${mobileMenuOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}
      >
        {/* Logo */}
        <div className="p-4 border-b border-gray-200 bg-gradient-to-r from-purple-50 to-violet-50">
          <div className="flex items-center justify-between">
            <Link to="/dashboard" className="flex items-center gap-2">
              {sidebarOpen ? (
                <img
                  src="https://res.cloudinary.com/daljxhxzf/image/upload/v1764182404/logo2_vdzczy.png"
                  alt="PitchDeck"
                  className="h-10"
                />
              ) : (
                <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-violet-600 rounded-xl flex items-center justify-center shadow-lg">
                  <Sparkles className="w-5 h-5 text-white" />
                </div>
              )}
            </Link>
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="hidden lg:flex p-2 hover:bg-purple-100 rounded-lg"
            >
              <Menu size={20} className="text-gray-600" />
            </button>
          </div>
        </div>

        {/* Navigation */}
        <nav className="p-3 space-y-1 overflow-y-auto h-[calc(100vh-180px)]">
          {getNavItems().map((item) => (
            <Link
              key={item.key}
              to={item.path}
              className={`sidebar-item w-full flex items-center gap-3 px-4 py-3 rounded-xl font-semibold text-sm ${
                activeSection === item.key ? "active text-white" : "text-gray-700"
              }`}
            >
              <item.icon size={20} />
              {sidebarOpen && <span>{item.label}</span>}
            </Link>
          ))}
        </nav>

        {/* User Section */}
        <div className="absolute bottom-0 left-0 right-0 p-3 border-t border-gray-200 bg-gradient-to-br from-purple-50 to-violet-50">
          <div className={`flex items-center gap-3 p-3 rounded-xl bg-white/70 ${!sidebarOpen ? "justify-center" : ""}`}>
            {user?.profile?.photo?.url ? (
              <img src={user.profile.photo.url} alt="" className="w-10 h-10 rounded-xl object-cover border-2 border-white shadow-lg" />
            ) : (
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-violet-600 flex items-center justify-center text-white font-bold shadow-lg">
                {user?.name?.charAt(0).toUpperCase() || "U"}
              </div>
            )}
            {sidebarOpen && (
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-gray-900 truncate">{user?.name}</p>
                <p className="text-xs text-gray-500 capitalize">{user?.role}</p>
              </div>
            )}
          </div>
          {sidebarOpen && (
            <button
              onClick={handleLogout}
              className="w-full mt-2 flex items-center justify-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded-xl font-semibold text-sm"
            >
              <LogOut size={18} />
              <span>Logout</span>
            </button>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <main className={`transition-all duration-300 ${sidebarOpen ? "lg:ml-64" : "lg:ml-20"}`}>
        {/* Top Header */}
        <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-xl border-b border-gray-200 px-4 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 hover:bg-purple-100 rounded-xl"
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>

            <div className="hidden md:flex flex-1 max-w-md mx-4">
              <div className="relative w-full">
                <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search..."
                  className="w-full pl-12 pr-4 py-2.5 bg-gray-50 border-2 border-gray-100 rounded-xl focus:border-purple-500 focus:bg-white transition-all font-medium text-sm"
                />
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button className="relative p-2.5 hover:bg-purple-50 rounded-xl">
                <Bell size={20} className="text-gray-600" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-gradient-to-r from-pink-500 to-rose-500 text-white text-xs rounded-full flex items-center justify-center font-bold">
                    {unreadCount}
                  </span>
                )}
              </button>
              <button className="p-2.5 hover:bg-purple-50 rounded-xl">
                <Settings size={20} className="text-gray-600" />
              </button>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="p-4 lg:p-8">
          {children}
        </div>
      </main>
    </div>
  );
}