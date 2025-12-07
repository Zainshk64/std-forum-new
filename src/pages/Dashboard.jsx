// src/pages/Dashboard.jsx
import React, { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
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
  TrendingUp,
  Award,
  BookOpen,
  Users,
  Briefcase,
  CheckCircle,
} from "lucide-react";

// API Configuration
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("authToken");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default function Dashboard() {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("home");
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  // Navigation items for Student/User
  const studentNavItems = [
    {
      key: "home",
      label: "Home",
      icon: Home,
      path: "/dashboard",
      description: "Dashboard overview",
    },
    {
      key: "resume",
      label: "Resume Builder",
      icon: FileText,
      path: "/dashboard/resume",
      description: "Create & manage resumes",
    },
    {
      key: "student-hub",
      label: "Student Hub",
      icon: GraduationCap,
      path: "/dashboard/student-hub",
      description: "Resources & community",
    },
    {
      key: "tracker",
      label: "Application Tracker",
      icon: Target,
      path: "/dashboard/tracker",
      description: "Track your applications",
    },
    {
      key: "chat-forum",
      label: "Chat Forum",
      icon: MessageSquare,
      path: "/dashboard/chat-forum",
      description: "Discuss with peers",
    },
    {
      key: "profile",
      label: "My Profile",
      icon: User,
      path: "/dashboard/profile",
      description: "Manage your profile",
    },
  ];

  // Additional navigation items for Admin
  const adminNavItems = [
    {
      key: "analytics",
      label: "Analytics",
      icon: BarChart3,
      path: "/dashboard/analytics",
      description: "View platform analytics",
    },
    {
      key: "admin",
      label: "Admin Panel",
      icon: Shield,
      path: "/dashboard/admin",
      description: "Manage users & content",
    },
  ];

  useEffect(() => {
    fetchUserData();
    fetchNotifications();
  }, []);

  useEffect(() => {
    // Determine active section from URL
    const path = location.pathname;
    if (path === "/dashboard" || path === "/dashboard/") {
      setActiveSection("home");
    } else {
      const section = path.split("/dashboard/")[1];
      if (section) {
        setActiveSection(section);
      }
    }
  }, [location.pathname]);

  const fetchUserData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("authToken");
      const userStr = localStorage.getItem("user");

      if (!token || !userStr) {
        navigate("/auth");
        return;
      }

      const response = await api.get("/auth/me");
      if (response.data.success) {
        setUser(response.data.data);
        localStorage.setItem("user", JSON.stringify(response.data.data));
      }
    } catch (err) {
      console.error("Error fetching user:", err);
      if (err.response?.status === 401) {
        localStorage.removeItem("authToken");
        localStorage.removeItem("user");
        navigate("/auth");
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchNotifications = async () => {
    try {
      const response = await api.get("/notifications");
      if (response.data.success) {
        setNotifications(response.data.notifications || []);
        setUnreadCount(response.data.unreadCount || 0);
      }
    } catch (err) {
      console.error("Error fetching notifications:", err);
    }
  };

  const handleLogout = async () => {
    try {
      await api.post("/auth/logout");
    } catch (err) {
      console.error("Logout error:", err);
    } finally {
      localStorage.removeItem("authToken");
      localStorage.removeItem("user");
      localStorage.removeItem("role");
      localStorage.removeItem("userId");
      navigate("/auth");
    }
  };

  const handleNavigation = (item) => {
    setActiveSection(item.key);
    navigate(item.path);
    setMobileMenuOpen(false);
  };

  // Get navigation items based on user role
  const getNavItems = () => {
    if (user?.role === "admin" || user?.role === "moderator") {
      return [...studentNavItems, ...adminNavItems];
    }
    return studentNavItems;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-violet-50 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-gray-600 font-semibold animate-pulse">
            Loading dashboard...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-violet-50"
      style={{
        fontFamily:
          "'Space Grotesk', 'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
      }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=Inter:wght@400;500;600;700&display=swap');
        
        .gradient-text {
          background: linear-gradient(135deg, #7c3aed 0%, #a855f7 50%, #c084fc 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        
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

        .card-hover {
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }
        
        .card-hover:hover {
          transform: translateY(-4px);
          box-shadow: 0 20px 40px rgba(124, 58, 237, 0.15);
        }

        @keyframes fade-in {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .animate-fade-in {
          animation: fade-in 0.3s ease-out;
        }

        .notification-badge {
          animation: pulse 2s infinite;
        }

        @keyframes pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.15); }
        }
      `}</style>

      {/* Mobile Menu Overlay */}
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
        } ${
          mobileMenuOpen
            ? "translate-x-0"
            : "-translate-x-full lg:translate-x-0"
        }`}
      >
        {/* Logo Section */}
        <div className="p-4 border-b border-gray-200 bg-gradient-to-r from-purple-50 to-violet-50">
          <div className="flex items-center justify-between">
            <Link to="/dashboard" className="flex items-center gap-2">
              {sidebarOpen ? (
                <img
                  src="https://res.cloudinary.com/daljxhxzf/image/upload/v1764182404/logo2_vdzczy.png"
                  alt="PitchDeck Logo"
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
              className="hidden lg:flex p-2 hover:bg-purple-100 rounded-lg transition-colors"
            >
              <Menu size={20} className="text-gray-600" />
            </button>
          </div>
          {sidebarOpen && (
            <p className="text-xs text-gray-500 font-medium mt-2">
              {user?.role === "admin" ? "Admin Dashboard" : "Student Portal"}
            </p>
          )}
        </div>

        {/* Navigation */}
        <nav className="p-3 space-y-1 overflow-y-auto h-[calc(100vh-200px)]">
          {getNavItems().map((item) => (
            <button
              key={item.key}
              onClick={() => handleNavigation(item)}
              className={`sidebar-item w-full flex items-center gap-3 px-4 py-3 rounded-xl font-semibold text-sm ${
                activeSection === item.key
                  ? "active text-white"
                  : "text-gray-700"
              }`}
              title={!sidebarOpen ? item.label : ""}
            >
              <item.icon size={20} className="flex-shrink-0" />
              {sidebarOpen && (
                <div className="flex-1 text-left">
                  <span className="block">{item.label}</span>
                  {activeSection !== item.key && (
                    <span className="text-xs text-gray-400 font-normal">
                      {item.description}
                    </span>
                  )}
                </div>
              )}
              {sidebarOpen && activeSection !== item.key && (
                <ChevronRight size={16} className="text-gray-400" />
              )}
            </button>
          ))}
        </nav>

        {/* User Profile Section */}
        <div className="absolute bottom-0 left-0 right-0 p-3 border-t border-gray-200 bg-gradient-to-br from-purple-50 to-violet-50">
          <div
            className={`flex items-center gap-3 p-3 rounded-xl bg-white/70 ${
              !sidebarOpen ? "justify-center" : ""
            }`}
          >
            {user?.profile?.photo?.url ? (
              <img
                src={user.profile.photo.url}
                alt="Profile"
                className="w-10 h-10 rounded-xl object-cover border-2 border-white shadow-lg flex-shrink-0"
              />
            ) : (
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-violet-600 flex items-center justify-center text-white font-bold shadow-lg flex-shrink-0">
                {user?.name?.charAt(0).toUpperCase() || "U"}
              </div>
            )}
            {sidebarOpen && (
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-gray-900 truncate">
                  {user?.name || "User"}
                </p>
                <p className="text-xs text-gray-500 font-medium flex items-center gap-1">
                  {user?.profile?.university?.isVerified && (
                    <CheckCircle
                      size={10}
                      className="text-green-600 flex-shrink-0"
                    />
                  )}
                  <span className="truncate capitalize">{user?.role}</span>
                </p>
              </div>
            )}
          </div>

          {sidebarOpen && (
            <button
              onClick={handleLogout}
              className="w-full mt-2 flex items-center justify-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded-xl font-semibold text-sm transition-colors"
            >
              <LogOut size={18} />
              <span>Logout</span>
            </button>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <main
        className={`transition-all duration-300 ${
          sidebarOpen ? "lg:ml-64" : "lg:ml-20"
        }`}
      >
        {/* Top Header */}
        <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-xl border-b border-gray-200 px-4 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 hover:bg-purple-100 rounded-xl transition-colors"
            >
              {mobileMenuOpen ? (
                <X size={24} className="text-gray-700" />
              ) : (
                <Menu size={24} className="text-gray-700" />
              )}
            </button>

            {/* Search Bar */}
            <div className="hidden md:flex flex-1 max-w-md mx-4">
              <div className="relative w-full">
                <Search
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  type="text"
                  placeholder="Search..."
                  className="w-full pl-12 pr-4 py-2.5 bg-gray-50 border-2 border-gray-100 rounded-xl focus:border-purple-500 focus:bg-white transition-all font-medium text-sm"
                />
              </div>
            </div>

            {/* Right Actions */}
            <div className="flex items-center gap-3">
              {/* Notifications */}
              <button className="relative p-2.5 hover:bg-purple-50 rounded-xl transition-colors">
                <Bell size={20} className="text-gray-600" />
                {unreadCount > 0 && (
                  <span className="notification-badge absolute -top-1 -right-1 w-5 h-5 bg-gradient-to-r from-pink-500 to-rose-500 text-white text-xs rounded-full flex items-center justify-center font-bold shadow-lg">
                    {unreadCount}
                  </span>
                )}
              </button>

              {/* Settings */}
              <button className="p-2.5 hover:bg-purple-50 rounded-xl transition-colors">
                <Settings size={20} className="text-gray-600" />
              </button>

              {/* User Quick View */}
              <div className="hidden sm:flex items-center gap-3 pl-3 border-l border-gray-200">
                {user?.profile?.photo?.url ? (
                  <img
                    src={user.profile.photo.url}
                    alt="Profile"
                    className="w-9 h-9 rounded-xl object-cover border-2 border-purple-100"
                  />
                ) : (
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-purple-500 to-violet-600 flex items-center justify-center text-white font-bold text-sm">
                    {user?.name?.charAt(0).toUpperCase() || "U"}
                  </div>
                )}
                <div className="hidden lg:block">
                  <p className="text-sm font-bold text-gray-900">
                    {user?.name}
                  </p>
                  <p className="text-xs text-gray-500 capitalize">
                    {user?.role}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Dashboard Content */}
        <div className="p-4 lg:p-8">
          {/* Home Section - Dashboard Overview */}
          {activeSection === "home" && (
            <DashboardHome user={user} navigate={navigate} />
          )}

          {/* Other sections will navigate to their respective pages */}
          {activeSection !== "home" && (
            <div className="text-center py-12">
              <p className="text-gray-500">
                Redirecting to {activeSection}...
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

// Dashboard Home Component - Shows overview with quick access cards
function DashboardHome({ user, navigate }) {
  const quickAccessCards = [
    {
      title: "Resume Builder",
      description: "Create professional resumes with AI assistance",
      icon: FileText,
      color: "from-blue-500 to-blue-600",
      bgColor: "bg-blue-50",
      path: "/dashboard/resume",
      stats: "3 Resumes",
    },
    {
      title: "Student Hub",
      description: "Access resources, courses, and learning materials",
      icon: GraduationCap,
      color: "from-green-500 to-green-600",
      bgColor: "bg-green-50",
      path: "/dashboard/student-hub",
      stats: "12 Resources",
    },
    {
      title: "Application Tracker",
      description: "Track and manage your job applications",
      icon: Target,
      color: "from-orange-500 to-orange-600",
      bgColor: "bg-orange-50",
      path: "/dashboard/tracker",
      stats: "8 Applications",
    },
    {
      title: "Chat Forum",
      description: "Connect and discuss with other students",
      icon: MessageSquare,
      color: "from-purple-500 to-purple-600",
      bgColor: "bg-purple-50",
      path: "/dashboard/chat-forum",
      stats: "25 Discussions",
    },
  ];

  const stats = [
    {
      label: "Profile Completion",
      value: `${user?.profile?.completionPercentage || 0}%`,
      icon: TrendingUp,
      color: "text-purple-600",
      bgColor: "bg-purple-100",
    },
    {
      label: "Total Posts",
      value: user?.statistics?.totalPosts || 0,
      icon: FileText,
      color: "text-blue-600",
      bgColor: "bg-blue-100",
    },
    {
      label: "Reputation",
      value: user?.statistics?.reputation || 0,
      icon: Award,
      color: "text-yellow-600",
      bgColor: "bg-yellow-100",
    },
    {
      label: "Connections",
      value: user?.statistics?.connectionsCount || 0,
      icon: Users,
      color: "text-green-600",
      bgColor: "bg-green-100",
    },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-purple-600 via-violet-600 to-purple-700 rounded-3xl p-8 text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2"></div>
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2"></div>

        <div className="relative z-10">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold mb-2">
                Welcome back, {user?.name?.split(" ")[0] || "Student"}! 👋
              </h1>
              <p className="text-purple-100 text-lg">
                Here's what's happening with your career journey today.
              </p>
            </div>
            <button
              onClick={() => navigate("/dashboard/profile")}
              className="px-6 py-3 bg-white text-purple-600 rounded-xl font-bold hover:bg-purple-50 transition-all shadow-lg flex items-center gap-2 self-start"
            >
              <User size={20} />
              View Profile
            </button>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <div
            key={index}
            className="bg-white rounded-2xl p-6 border-2 border-gray-100 card-hover"
          >
            <div
              className={`w-12 h-12 ${stat.bgColor} rounded-xl flex items-center justify-center mb-4`}
            >
              <stat.icon size={24} className={stat.color} />
            </div>
            <p className="text-sm text-gray-500 font-medium mb-1">
              {stat.label}
            </p>
            <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Quick Access Cards */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Quick Access</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {quickAccessCards.map((card, index) => (
            <button
              key={index}
              onClick={() => navigate(card.path)}
              className="bg-white rounded-2xl p-6 border-2 border-gray-100 card-hover text-left group"
            >
              <div
                className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${card.color} flex items-center justify-center mb-4 shadow-lg group-hover:scale-110 transition-transform`}
              >
                <card.icon size={28} className="text-white" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-1">
                {card.title}
              </h3>
              <p className="text-sm text-gray-500 mb-3">{card.description}</p>
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-purple-600 bg-purple-50 px-3 py-1 rounded-full">
                  {card.stats}
                </span>
                <ChevronRight
                  size={18}
                  className="text-gray-400 group-hover:text-purple-600 group-hover:translate-x-1 transition-all"
                />
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Recent Activity Section */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Recent Applications */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 border-2 border-gray-100">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-gray-900">
              Recent Activity
            </h3>
            <button className="text-purple-600 text-sm font-semibold hover:underline">
              View All
            </button>
          </div>
          <div className="space-y-4">
            {[1, 2, 3].map((_, i) => (
              <div
                key={i}
                className="flex items-center gap-4 p-4 rounded-xl bg-gray-50 hover:bg-purple-50 transition-colors"
              >
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-violet-600 flex items-center justify-center text-white">
                  <Briefcase size={18} />
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-gray-900">
                    Applied to Software Developer
                  </p>
                  <p className="text-sm text-gray-500">
                    Tech Company Inc. • 2 hours ago
                  </p>
                </div>
                <span className="px-3 py-1 bg-yellow-100 text-yellow-700 rounded-full text-xs font-bold">
                  In Review
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Profile Completion */}
        <div className="bg-white rounded-2xl p-6 border-2 border-gray-100">
          <h3 className="text-xl font-bold text-gray-900 mb-4">
            Complete Your Profile
          </h3>
          <div className="relative pt-4">
            <div className="flex items-center justify-center mb-4">
              <div className="relative">
                <svg className="w-32 h-32 transform -rotate-90">
                  <circle
                    cx="64"
                    cy="64"
                    r="56"
                    fill="none"
                    stroke="#e5e7eb"
                    strokeWidth="8"
                  />
                  <circle
                    cx="64"
                    cy="64"
                    r="56"
                    fill="none"
                    stroke="url(#gradient)"
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray={`${
                      (user?.profile?.completionPercentage || 0) * 3.52
                    } 352`}
                  />
                  <defs>
                    <linearGradient
                      id="gradient"
                      x1="0%"
                      y1="0%"
                      x2="100%"
                      y2="0%"
                    >
                      <stop offset="0%" stopColor="#7c3aed" />
                      <stop offset="100%" stopColor="#a855f7" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-2xl font-bold text-gray-900">
                    {user?.profile?.completionPercentage || 0}%
                  </span>
                </div>
              </div>
            </div>
            <button
              onClick={() => navigate("/dashboard/profile")}
              className="w-full py-3 bg-gradient-to-r from-purple-600 to-violet-600 text-white rounded-xl font-bold hover:shadow-lg transition-all"
            >
              Complete Profile
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}