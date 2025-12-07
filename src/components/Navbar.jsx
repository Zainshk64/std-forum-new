// import React, { useState, useEffect, useRef } from "react";
// import axios from "axios";
// import {
//   Menu,
//   X,
//   Home,
//   BarChart3,
//   FileText,
//   GraduationCap,
//   Target,
//   Shield,
//   MessageSquare,
//   Bell,
//   Search,
//   ChevronDown,
//   Settings,
//   LogOut,
//   User,
//   Sparkles,
//   Zap,
//   Trash2,
//   CheckCheck,
// } from "lucide-react";
// import { Link } from "react-router-dom";

// // Create API instance
// const api = axios.create({
//   baseURL: "http://localhost:5000/api",
//   withCredentials: true,
// });

// // Add interceptor to inject token
// api.interceptors.request.use((config) => {
//   const token = localStorage.getItem("authToken");
//   if (token) {
//     config.headers.Authorization = `Bearer ${token}`;
//   }
//   return config;
// });

// const Navbar = () => {
//   const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
//   const [isLoggedIn, setIsLoggedIn] = useState(false);
//   const [user, setUser] = useState(null);
//   const [showProfileMenu, setShowProfileMenu] = useState(false);
//   const [showNotifications, setShowNotifications] = useState(false);

//   // Notification State
//   const [notifications, setNotifications] = useState([]);
//   const [unreadCount, setUnreadCount] = useState(0);
//   const [loadingNotifications, setLoadingNotifications] = useState(false);

//   useEffect(() => {
//     checkLoginStatus();
//     // Close dropdowns on click outside
//     const handleClickOutside = (event) => {
//       if (showNotifications || showProfileMenu) {
//         // Logic handled by the backdrop div, but good to have cleanup
//       }
//     };
//     document.addEventListener("mousedown", handleClickOutside);
//     return () => document.removeEventListener("mousedown", handleClickOutside);
//   }, []);

//   // Fetch notifications when user logs in or notification menu opens
//   useEffect(() => {
//     if (isLoggedIn) {
//       fetchNotifications();
//       // Poll for new notifications every minute
//       const interval = setInterval(fetchNotifications, 60000);
//       return () => clearInterval(interval);
//     }
//   }, [isLoggedIn]);

//   const checkLoginStatus = () => {
//     const token = localStorage.getItem("authToken");
//     const userStr = localStorage.getItem("user");
//     if (token && userStr) {
//       setIsLoggedIn(true);
//       setUser(JSON.parse(userStr));
//     } else {
//       setIsLoggedIn(false);
//       setUser(null);
//     }
//   };

//   const fetchNotifications = async () => {
//     try {
//       const response = await api.get("/notifications");
//       if (response.data.success) {
//         setNotifications(response.data.notifications);
//         setUnreadCount(response.data.unreadCount);
//       }
//     } catch (error) {
//       console.error("Error fetching notifications:", error);
//     }
//   };

//   const markAsRead = async (notificationId) => {
//     try {
//       await api.put(`/notifications/${notificationId}/read`);
//       // Update local state
//       setNotifications((prev) =>
//         prev.map((n) => (n._id === notificationId ? { ...n, isRead: true } : n))
//       );
//       setUnreadCount((prev) => Math.max(0, prev - 1));
//     } catch (error) {
//       console.error("Error marking notification as read:", error);
//     }
//   };

//   const markAllAsRead = async () => {
//     try {
//       await api.put("/notifications/read-all");
//       setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
//       setUnreadCount(0);
//     } catch (error) {
//       console.error("Error marking all as read:", error);
//     }
//   };

//   const clearAllNotifications = async () => {
//     try {
//       await api.delete("/notifications");
//       setNotifications([]);
//       setUnreadCount(0);
//     } catch (error) {
//       console.error("Error clearing notifications:", error);
//     }
//   };

//   const handleLogout = () => {
//     localStorage.removeItem("authToken");
//     localStorage.removeItem("user");
//     setIsLoggedIn(false);
//     setUser(null);
//     window.location.href = "/auth";
//   };

//   // Format time helper
//   const formatTime = (dateString) => {
//     const date = new Date(dateString);
//     const now = new Date();
//     const diffInSeconds = Math.floor((now - date) / 1000);

//     if (diffInSeconds < 60) return "Just now";
//     if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
//     if (diffInSeconds < 86400)
//       return `${Math.floor(diffInSeconds / 3600)}h ago`;
//     return `${Math.floor(diffInSeconds / 86400)}d ago`;
//   };

//   // Get notification icon based on type
//   const getNotificationIcon = (type) => {
//     switch (type) {
//       case "warning":
//         return "⚠️";
//       case "suspension":
//         return "🚫";
//       case "ban":
//         return "⛔";
//       case "message":
//         return "💬";
//       case "reply":
//         return "↩️";
//       case "mention":
//         return "👋";
//       case "job":
//         return "💼";
//       default:
//         return "📢";
//     }
//   };

//   return (
//     <>
//       <style>{`
//         @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=Inter:wght@400;500;600;700&display=swap');
        
//         * {
//           font-family: 'Space Grotesk', 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
//         }

//         .gradient-text {
//           background: linear-gradient(135deg, #7c3aed 0%, #a855f7 50%, #c084fc 100%);
//           -webkit-background-clip: text;
//           -webkit-text-fill-color: transparent;
//           background-clip: text;
//           animation: gradientShift 3s ease infinite;
//           background-size: 200% 200%;
//         }

//         @keyframes gradientShift {
//           0%, 100% { background-position: 0% 50%; }
//           50% { background-position: 100% 50%; }
//         }

//         .nav-link {
//           position: relative;
//           transition: all 0.2s ease;
//         }

//         .nav-link:hover {
//           transform: translateY(-1px);
//         }

//         .nav-link::after {
//           content: '';
//           position: absolute;
//           bottom: -2px;
//           left: 50%;
//           transform: translateX(-50%) scaleX(0);
//           width: 100%;
//           height: 3px;
//           background: linear-gradient(90deg, #7c3aed, #a855f7);
//           border-radius: 2px;
//           transition: transform 0.3s ease;
//         }

//         .nav-link:hover::after {
//           transform: translateX(-50%) scaleX(1);
//         }

//         .glass-effect {
//           background: rgba(255, 255, 255, 0.95);
//           backdrop-filter: blur(12px);
//           -webkit-backdrop-filter: blur(12px);
//         }

//         .dropdown-enter {
//           animation: slideDown 0.2s ease-out;
//         }

//         @keyframes slideDown {
//           from {
//             opacity: 0;
//             transform: translateY(-10px);
//           }
//           to {
//             opacity: 1;
//             transform: translateY(0);
//           }
//         }

//         .notification-badge {
//           animation: pulse 2s infinite;
//         }

//         @keyframes pulse {
//           0%, 100% {
//             transform: scale(1);
//           }
//           50% {
//             transform: scale(1.15);
//           }
//         }

//         .mobile-menu-enter {
//           animation: slideInFromTop 0.3s ease-out;
//         }

//         @keyframes slideInFromTop {
//           from {
//             opacity: 0;
//             transform: translateY(-20px);
//           }
//           to {
//             opacity: 1;
//             transform: translateY(0);
//           }
//         }

//         .btn-primary {
//           background: linear-gradient(135deg, #7c3aed 0%, #a855f7 100%);
//           transition: all 0.3s ease;
//         }

//         .btn-primary:hover {
//           transform: translateY(-2px);
//           box-shadow: 0 10px 25px -5px rgba(124, 58, 237, 0.4);
//         }

//         .profile-avatar {
//           background: linear-gradient(135deg, #7c3aed 0%, #a855f7 100%);
//           transition: all 0.3s ease;
//         }

//         .profile-avatar:hover {
//           transform: rotate(-5deg) scale(1.05);
//         }
//       `}</style>

//       <nav className="glass-effect border-b border-gray-200/50 shadow-sm sticky top-0 z-50">
//         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
//           <div className="flex items-center justify-between h-16">
//             {/* Logo */}
//             <div className="flex-shrink-0">
//               <Link to="/" className="flex items-center gap-2 group">
//                 <div className="relative">
//                   <div className="w-14 h-12 bg-white rounded-lg flex items-center justify-center transform transition-all duration-300 group-hover:scale-110 shadow-lg overflow-hidden">
//                     <img
//                       src="/logo.png"
//                       alt="PitchDeck Logo"
//                       className="w-full h-full object-contain"
//                     />
//                   </div>
//                   <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-400 rounded-full border-2 border-white"></div>
//                 </div>
//                 <span className="text-xl font-bold hidden sm:block">
//                   Pitch<span className="gradient-text">Deck</span>
//                 </span>
//               </Link>
//             </div>

//             {/* Desktop Menu */}
//             <div className="hidden lg:flex items-center space-x-1">
//               <Link
//                 to="/"
//                 className="nav-link flex items-center gap-2 text-gray-700 text-sm font-semibold px-4 py-2 rounded-xl hover:bg-gradient-to-r hover:from-purple-50 hover:to-violet-50 hover:text-purple-600"
//               >
//                 <Home size={18} />
//                 Home
//               </Link>

//               {(user?.role === "admin" || user?.role === "moderator") && (
//                 <>
//                   <Link
//                     to="/analytics"
//                     className="nav-link flex items-center gap-2 text-gray-700 text-sm font-semibold px-4 py-2 rounded-xl hover:bg-gradient-to-r hover:from-indigo-50 hover:to-pink-50 hover:text-indigo-600"
//                   >
//                     <BarChart3 size={18} />
//                     Analytics
//                   </Link>
//                   <Link
//                     to="/admin"
//                     className="nav-link flex items-center gap-2 text-gray-700 text-sm font-semibold px-4 py-2 rounded-xl hover:bg-gradient-to-r hover:from-indigo-50 hover:to-pink-50 hover:text-indigo-600"
//                   >
//                     <Shield size={18} />
//                     Admin
//                   </Link>
//                 </>
//               )}


//               <Link
//                 to="/student"
//                 className="nav-link flex items-center gap-2 text-gray-700 text-sm font-semibold px-4 py-2 rounded-xl hover:bg-gradient-to-r hover:from-indigo-50 hover:to-pink-50 hover:text-indigo-600"
//               >
//                 <GraduationCap size={18} />
//                 Student Hub
//               </Link>
//               <Link
//                 to="/cv"
//                 className="nav-link flex items-center gap-2 text-gray-700 text-sm font-semibold px-4 py-2 rounded-xl hover:bg-gradient-to-r hover:from-indigo-50 hover:to-pink-50 hover:text-indigo-600"
//               >
//                 <FileText size={18} />
//                 Resume
//               </Link>

//               <Link
//                 to="/tracker"
//                 className="nav-link flex items-center gap-2 text-gray-700 text-sm font-semibold px-4 py-2 rounded-xl hover:bg-gradient-to-r hover:from-indigo-50 hover:to-pink-50 hover:text-indigo-600"
//               >
//                 <Target size={18} />
//                 Tracker
//               </Link>
//               <Link
//                 to="/chat-forum"
//                 className="nav-link flex items-center gap-2 text-gray-700 text-sm font-semibold px-4 py-2 rounded-xl hover:bg-gradient-to-r hover:from-indigo-50 hover:to-pink-50 hover:text-indigo-600"
//               >
//                 <MessageSquare size={18} />
//                 Chat Forum
//               </Link>
//             </div>

//             {/* Right Side Actions */}
//             <div className="hidden lg:flex items-center gap-2">
//               {/* Search */}
//               <button className="p-2.5 text-gray-600 hover:text-purple-600 hover:bg-purple-50 rounded-xl transition-all">
//                 <Search size={20} />
//               </button>

//               {isLoggedIn ? (
//                 <>
//                   {/* Notifications */}
//                   <div className="relative">
//                     <button
//                       onClick={() => {
//                         setShowNotifications(!showNotifications);
//                         setShowProfileMenu(false);
//                         if (!showNotifications) fetchNotifications();
//                       }}
//                       className="p-2.5 text-gray-600 hover:text-purple-600 hover:bg-purple-50 rounded-xl transition-all relative"
//                     >
//                       <Bell size={20} />
//                       {unreadCount > 0 && (
//                         <span className="notification-badge absolute -top-1 -right-1 w-5 h-5 bg-gradient-to-r from-pink-500 to-rose-500 text-white text-xs rounded-full flex items-center justify-center font-bold shadow-lg">
//                           {unreadCount}
//                         </span>
//                       )}
//                     </button>

//                     {/* Notifications Dropdown */}
//                     {showNotifications && (
//                       <div className="dropdown-enter absolute right-0 mt-3 w-96 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden z-50">
//                         <div className="px-5 py-4 bg-gradient-to-r from-purple-50 to-violet-50 border-b border-gray-100 flex items-center justify-between">
//                           <div className="flex items-center gap-2">
//                             <h3 className="font-bold text-gray-900 text-lg">
//                               Notifications
//                             </h3>
//                             {unreadCount > 0 && (
//                               <span className="px-2 py-0.5 bg-purple-100 text-purple-700 text-xs font-bold rounded-full">
//                                 {unreadCount} new
//                               </span>
//                             )}
//                           </div>
//                           <div className="flex gap-3">
//                             <button
//                               onClick={markAllAsRead}
//                               className="text-xs text-purple-600 font-semibold hover:text-purple-700 transition-colors flex items-center gap-1"
//                               title="Mark all as read"
//                             >
//                               <CheckCheck size={14} /> Mark all read
//                             </button>
//                             <button
//                               onClick={clearAllNotifications}
//                               className="text-xs text-red-500 font-semibold hover:text-red-600 transition-colors flex items-center gap-1"
//                               title="Clear all"
//                             >
//                               <Trash2 size={14} /> Clear
//                             </button>
//                           </div>
//                         </div>

//                         <div className="max-h-96 overflow-y-auto">
//                           {notifications.length === 0 ? (
//                             <div className="p-8 text-center text-gray-500">
//                               <Bell
//                                 size={32}
//                                 className="mx-auto mb-2 opacity-20"
//                               />
//                               <p>No notifications yet</p>
//                             </div>
//                           ) : (
//                             notifications.map((notif) => (
//                               <div
//                                 key={notif._id}
//                                 onClick={() =>
//                                   !notif.isRead && markAsRead(notif._id)
//                                 }
//                                 className={`px-5 py-4 hover:bg-gray-50 cursor-pointer border-b border-gray-50 transition-all ${
//                                   !notif.isRead ? "bg-indigo-50/30" : ""
//                                 }`}
//                               >
//                                 <div className="flex items-start gap-3">
//                                   <div className="text-xl mt-1">
//                                     {getNotificationIcon(notif.type)}
//                                   </div>
//                                   <div className="flex-1">
//                                     <p
//                                       className={`text-sm ${
//                                         !notif.isRead
//                                           ? "font-bold text-gray-900"
//                                           : "text-gray-700"
//                                       }`}
//                                     >
//                                       {notif.message}
//                                     </p>
//                                     <p className="text-xs text-gray-400 mt-1.5 flex justify-between">
//                                       <span>{formatTime(notif.createdAt)}</span>
//                                       {notif.type === "warning" && (
//                                         <span className="text-red-500 font-bold">
//                                           Action Required
//                                         </span>
//                                       )}
//                                     </p>
//                                   </div>
//                                   {!notif.isRead && (
//                                     <div className="w-2 h-2 rounded-full bg-gradient-to-r from-indigo-500 to-pink-500 mt-2 flex-shrink-0" />
//                                   )}
//                                 </div>
//                               </div>
//                             ))
//                           )}
//                         </div>
//                       </div>
//                     )}
//                   </div>

//                   {/* Profile Menu */}
//                   <div className="relative">
//                     <button
//                       onClick={() => {
//                         setShowProfileMenu(!showProfileMenu);
//                         setShowNotifications(false);
//                       }}
//                       className="flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-indigo-50 transition-all"
//                     >
//                       <div className="profile-avatar w-9 h-9 rounded-xl flex items-center justify-center text-white font-bold text-sm shadow-md overflow-hidden">
//                         {user?.avatar ? (
//                           <img
//                             src={user.avatar}
//                             alt="Profile"
//                             className="w-full h-full object-cover"
//                           />
//                         ) : (
//                           user?.name?.charAt(0).toUpperCase() || "U"
//                         )}
//                       </div>
//                       <ChevronDown size={16} className="text-gray-600" />
//                     </button>

//                     {/* Profile Dropdown */}
//                     {showProfileMenu && (
//                       <div className="dropdown-enter absolute right-0 mt-3 w-64 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden z-50">
//                         <div className="px-5 py-4 bg-gradient-to-r from-indigo-50 to-pink-50 border-b border-gray-100">
//                           <p className="font-bold text-gray-900 truncate">
//                             {user?.name || "User"}
//                           </p>
//                           <p className="text-xs text-gray-600 mt-1 truncate">
//                             {user?.email}
//                           </p>
//                           <span className="inline-block mt-2 px-2 py-0.5 bg-white/50 rounded text-xs font-semibold text-indigo-600 border border-indigo-100">
//                             {user?.role?.charAt(0).toUpperCase() +
//                               user?.role?.slice(1)}
//                           </span>
//                         </div>
//                         <div className="py-2">
//                           <a
//                             href="/student"
//                             className="flex items-center gap-3 px-5 py-3 text-sm font-semibold text-gray-700 hover:bg-indigo-50 hover:text-indigo-600 transition-all"
//                           >
//                             <User size={18} />
//                             My Profile
//                           </a>
//                           <a
//                             href="/settings"
//                             className="flex items-center gap-3 px-5 py-3 text-sm font-semibold text-gray-700 hover:bg-indigo-50 hover:text-indigo-600 transition-all"
//                           >
//                             <Settings size={18} />
//                             Settings
//                           </a>
//                         </div>
//                         <div className="border-t border-gray-100">
//                           <button
//                             onClick={handleLogout}
//                             className="flex items-center gap-3 px-5 py-3 text-sm font-semibold text-rose-600 hover:bg-rose-50 transition-all w-full"
//                           >
//                             <LogOut size={18} />
//                             Logout
//                           </button>
//                         </div>
//                       </div>
//                     )}
//                   </div>
//                 </>
//               ) : (
//                 <>
//                   <Link
//                     to="/auth"
//                     className="px-5 py-2 text-sm font-semibold text-gray-700 hover:text-indigo-600 transition-all duration-300 rounded-xl hover:bg-indigo-50"
//                   >
//                     Login
//                   </Link>
//                   <Link
//                     to="/auth"
//                     className="btn-primary px-6 py-2.5 text-sm font-bold text-white rounded-xl shadow-md flex items-center gap-2"
//                   >
//                     <Zap size={16} />
//                     Get Started
//                   </Link>
//                 </>
//               )}
//             </div>

//             {/* Mobile Menu Button */}
//             <div className="lg:hidden">
//               <button
//                 onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
//                 className="text-gray-700 p-2 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all"
//               >
//                 {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
//               </button>
//             </div>
//           </div>
//         </div>

//         {/* Mobile Menu */}
//         {isMobileMenuOpen && (
//           <div className="lg:hidden mobile-menu-enter">
//             <div className="px-4 pt-2 pb-4 space-y-2 bg-white border-t border-gray-100">
//               {isLoggedIn && (
//                 <div className="px-4 py-4 bg-gradient-to-r from-indigo-50 to-pink-50 rounded-2xl mb-3">
//                   <div className="flex items-center gap-3">
//                     <div className="profile-avatar w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold shadow-md overflow-hidden">
//                       {user?.avatar ? (
//                         <img
//                           src={user.avatar}
//                           alt="Profile"
//                           className="w-full h-full object-cover"
//                         />
//                       ) : (
//                         user?.name?.charAt(0).toUpperCase() || "U"
//                       )}
//                     </div>
//                     <div className="overflow-hidden">
//                       <p className="font-bold text-gray-900 text-sm truncate">
//                         {user?.name}
//                       </p>
//                       <p className="text-xs text-gray-600 truncate">
//                         {user?.email}
//                       </p>
//                     </div>
//                   </div>
//                 </div>
//               )}

//               <a
//                 href="/home"
//                 className="flex items-center gap-3 text-gray-700 px-4 py-3 rounded-xl hover:bg-indigo-50 hover:text-indigo-600 transition-all font-semibold"
//               >
//                 <Home size={20} />
//                 <span className="text-sm">Home</span>
//               </a>

//               {(user?.role === "admin" || user?.role === "moderator") && (
//                 <>
//                   <Link
//                     to="/analytics"
//                     className="flex items-center gap-3 text-gray-700 px-4 py-3 rounded-xl hover:bg-indigo-50 hover:text-indigo-600 transition-all font-semibold"
//                   >
//                     <BarChart3 size={20} />
//                     <span className="text-sm">Analytics</span>
//                   </Link>
//                   <Link
//                     to="/admin"
//                     className="flex items-center gap-3 text-gray-700 px-4 py-3 rounded-xl hover:bg-indigo-50 hover:text-indigo-600 transition-all font-semibold"
//                   >
//                     <Shield size={20} />
//                     <span className="text-sm">Admin</span>
//                   </Link>
//                 </>
//               )}

//               <Link
//                 to="/cv"
//                 className="flex items-center gap-3 text-gray-700 px-4 py-3 rounded-xl hover:bg-indigo-50 hover:text-indigo-600 transition-all font-semibold"
//               >
//                 <FileText size={20} />
//                 <span className="text-sm">Resume</span>
//               </Link>

//               <Link
//                 to="/student"
//                 className="flex items-center gap-3 text-gray-700 px-4 py-3 rounded-xl hover:bg-indigo-50 hover:text-indigo-600 transition-all font-semibold"
//               >
//                 <GraduationCap size={20} />
//                 <span className="text-sm">Student Hub</span>
//               </Link>

//               <Link
//                 to="/tracker"
//                 className="flex items-center gap-3 text-gray-700 px-4 py-3 rounded-xl hover:bg-indigo-50 hover:text-indigo-600 transition-all font-semibold"
//               >
//                 <Target size={20} />
//                 <span className="text-sm">Tracker</span>
//               </Link>
//               <Link
//                 to="/chat-forum"
//                 className="nav-link flex items-center gap-2 text-gray-700 text-sm font-semibold px-4 py-2 rounded-xl hover:bg-gradient-to-r hover:from-indigo-50 hover:to-pink-50 hover:text-indigo-600"
//               >
//                 <MessageSquare size={18} />
//                 Chat Forum
//               </Link>

//               {isLoggedIn && (
//                 <>
//                   <Link
//                     to="/student"
//                     className="flex items-center gap-3 text-gray-700 px-4 py-3 rounded-xl hover:bg-indigo-50 hover:text-indigo-600 transition-all font-semibold"
//                   >
//                     <User size={20} />
//                     <span className="text-sm">My Profile</span>
//                   </Link>

//                   <Link
//                     to="/settings"
//                     className="flex items-center gap-3 text-gray-700 px-4 py-3 rounded-xl hover:bg-indigo-50 hover:text-indigo-600 transition-all font-semibold"
//                   >
//                     <Settings size={20} />
//                     <span className="text-sm">Settings</span>
//                   </Link>
//                 </>
//               )}

//               {/* Auth Buttons for Mobile */}
//               <div className="pt-3 space-y-2 border-t border-gray-100 mt-3">
//                 {isLoggedIn ? (
//                   <button
//                     onClick={handleLogout}
//                     className="w-full flex items-center justify-center gap-2 px-5 py-3 text-sm font-bold text-rose-600 border-2 border-rose-200 rounded-xl hover:bg-rose-50 transition-all"
//                   >
//                     <LogOut size={18} />
//                     Logout
//                   </button>
//                 ) : (
//                   <>
//                     <Link
//                       to="/auth"
//                       className="block w-full text-center px-5 py-3 text-sm font-bold text-gray-700 border-2 border-gray-200 rounded-xl hover:border-indigo-600 hover:text-indigo-600 hover:bg-indigo-50 transition-all"
//                     >
//                       Login
//                     </Link>
//                     <Link
//                       to="/auth"
//                       className="btn-primary block w-full text-center px-5 py-3 text-sm font-bold text-white rounded-xl shadow-md flex items-center justify-center gap-2"
//                     >
//                       <Zap size={18} />
//                       Get Started
//                     </Link>
//                   </>
//                 )}
//               </div>
//             </div>
//           </div>
//         )}
//       </nav>

//       {/* Click outside to close dropdowns */}
//       {(showProfileMenu || showNotifications) && (
//         <div
//           className="fixed inset-0 z-40"
//           onClick={() => {
//             setShowProfileMenu(false);
//             setShowNotifications(false);
//           }}
//         />
//       )}
//     </>
//   );
// };

// export default Navbar;
