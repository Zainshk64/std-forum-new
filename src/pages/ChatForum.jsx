// ChatForum.jsx
import React, { useState, useEffect, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  MessageSquare,
  Search,
  Send,
  Plus,
  ArrowLeft,
  AlertOctagon,
  User,
  Trash,
  Bell,
  ThumbsUp,
  ThumbsDown,
  FileText,
  X,
  ChevronLeft,
  ChevronRight,
  Menu,
  Settings,
  LogOut,
  TrendingUp,
  Users,
  Clock,
  Star,
  Filter,
  MoreVertical,
  Heart,
  Bookmark,
  Share2,
  Eye,
  Loader2,
  Edit3,
  Check,
  Tag,
  Home,
} from "lucide-react";
import { Link } from "react-router-dom";

// Import API functions
import {
  getAllForums,
  getForumById,
  createForum,
  updateForum,
  createThread,
  getThreadById,
  replyToThread,
  voteOnThread,
  voteOnReply,
  searchThreads,
  deleteThread,
  isAdmin,
  getUserRole,
} from "../api/ChatForumApi";
import ChatPanel from "../components/ChatForum/ChatPanel";

// ============ CONSTANTS ============
const CATEGORIES = [
  {
    id: "Careers",
    name: "Careers",
    icon: TrendingUp,
    description: "Jobs, internships, application tips",
  },
  {
    id: "Study Help",
    name: "Study Help",
    icon: FileText,
    description: "Subject support and study groups",
  },
  {
    id: "Interests",
    name: "Interests",
    icon: Star,
    description: "Hobbies and personal interests",
  },
  {
    id: "General",
    name: "General",
    icon: Users,
    description: "General discussions",
  },
  {
    id: "Announcements",
    name: "Announcements",
    icon: Bell,
    description: "Important announcements",
  },
];

const FORUM_ICONS = [
  "💬",
  "📚",
  "💼",
  "🎯",
  "🚀",
  "💡",
  "🔥",
  "⭐",
  "📝",
  "🎓",
  "💻",
  "🌟",
];

// ============ TOAST COMPONENT ============
const Toast = ({ message, type = "error", onClose }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, 4000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const bgColor =
    type === "success"
      ? "bg-green-500"
      : type === "error"
      ? "bg-red-500"
      : "bg-blue-500";
  const Icon =
    type === "success" ? Check : type === "error" ? AlertOctagon : Bell;

  return (
    <motion.div
      initial={{ opacity: 0, y: -20, x: "-50%" }}
      animate={{ opacity: 1, y: 0, x: "-50%" }}
      exit={{ opacity: 0, y: -20, x: "-50%" }}
      className={`fixed top-4 left-1/2 ${bgColor} text-white px-6 py-4 rounded-xl flex items-center gap-3 shadow-2xl z-50 max-w-md`}
    >
      <Icon size={20} />
      <p className="font-medium">{message}</p>
      <button
        onClick={onClose}
        className="ml-2 p-1 rounded-lg hover:bg-white/20 transition-colors"
      >
        <X size={16} />
      </button>
    </motion.div>
  );
};

// ============ LOADING SPINNER ============
const LoadingSpinner = ({ size = "default", text = "Loading..." }) => (
  <div className="flex flex-col items-center justify-center py-12">
    <Loader2
      className={`animate-spin text-purple-600 ${
        size === "small" ? "w-6 h-6" : "w-10 h-10"
      }`}
    />
    <p className="text-sm text-gray-500 mt-3">{text}</p>
  </div>
);

// ============ TOP BAR ============
const TopBar = ({
  onSearch,
  search,
  onMenuClick,
  isMobile,
  onNewThread,
  isAdmin,
  onNewForum,
}) => (
  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
    <div className="flex items-center gap-4">
      {isMobile && (
        <button
          onClick={onMenuClick}
          className="p-2 rounded-xl bg-white border border-gray-200 shadow-sm hover:shadow-md transition-all duration-300"
        >
          <Menu size={20} className="text-gray-600" />
        </button>
      )}
      <div>
        <h2 className="text-2xl sm:text-3xl font-bold">
          <span className="text-gray-800">Community </span>
          <span className="gradient-text">Forum</span>
        </h2>
        <p className="text-sm text-gray-500 mt-1">
          Discuss, share, and grow together
        </p>
      </div>
    </div>

    <div className="flex items-center gap-3 w-full sm:w-auto">
      <div className="relative flex-1 sm:flex-none">
        <input
          value={search}
          onChange={(e) => onSearch(e.target.value)}
          placeholder="Search threads..."
          className="w-full sm:w-72 lg:w-80 pl-11 pr-4 py-3 rounded-xl border border-gray-200 bg-white shadow-sm text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-400 transition-all duration-300"
        />
        <Search
          className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
          size={18}
        />
      </div>

      {isAdmin && (
        <button
          onClick={onNewForum}
          className="hidden md:inline-flex items-center gap-2 px-4 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-xl shadow-lg shadow-emerald-500/25 hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 font-medium text-sm"
        >
          <Plus size={18} /> Forum
        </button>
      )}

      <button
        onClick={onNewThread}
        className="hidden sm:inline-flex items-center gap-2 px-5 py-3 bg-gradient-to-r from-purple-600 to-violet-600 text-white rounded-xl shadow-lg shadow-purple-500/25 hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 font-medium text-sm"
      >
        <Plus size={18} /> New Thread
      </button>

      <button
        onClick={onNewThread}
        className="sm:hidden p-3 bg-gradient-to-r from-purple-600 to-violet-600 text-white rounded-xl shadow-lg shadow-purple-500/25"
      >
        <Plus size={20} />
      </button>
    </div>
  </div>
);

// ============ SIDEBAR ============
const Sidebar = ({
  forums,
  activeForumId,
  setActiveForumId,
  user,
  isOpen,
  onClose,
  isMobile,
  loadingForums,
  isAdminUser,
  onEditForum,
}) => {
  const getCategoryIcon = (category) => {
    const found = CATEGORIES.find((c) => c.id === category);
    return found?.icon || FileText;
  };

  const sidebarContent = (
    <>
      {/* Logo Section */}
      <div className="p-6 border-b border-gray-100">
        <div className="flex items-center justify-between">
          <div>
            <Link to={`${isAdminUser ? '/admin' : '/student'}`}
            >
              <img
                src="https://res.cloudinary.com/daljxhxzf/image/upload/v1764182404/logo2_vdzczy.png"
                alt="PitchDeck Logo"
                className="h-10"
              />
            </Link>
            <p className="text-sm mt-3 text-gray-500 font-medium">Chat Forum</p>
          </div>
          {isMobile && (
            <button
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <X size={20} className="text-gray-500" />
            </button>
          )}
        </div>
      </div>

      {/* Navigation */}
      <nav className="p-4 flex-1 overflow-y-auto">

        <Link 
        to={`${isAdminUser ? '/admin' : '/student'}`}
          className="w-full flex items-center cursor-pointer gap-3 px-4 py-3 mb-3 rounded-xl font-semibold text-sm text-gray-700 sidebar-item"
        >
          <Home size={20} />
          <span>Back to Dashbaord</span>
        </Link>
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3 px-3">
          Main Menu
        </p>

        <button
          onClick={() => {
            setActiveForumId("all");
            isMobile && onClose();
          }}
          className={`sidebar-item w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm mb-2 transition-all duration-300 ${
            activeForumId === "all"
              ? "active text-white shadow-lg shadow-purple-500/30"
              : "text-gray-600 hover:bg-purple-50"
          }`}
        >
          <LayoutDashboard size={18} />
          <span>All Forums</span>
          <span
            className={`ml-auto text-xs px-2 py-1 rounded-full ${
              activeForumId === "all" ? "bg-white/20" : "bg-gray-100"
            }`}
          >
            {forums.length}
          </span>
        </button>

        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3 mt-6 px-3">
          Forums
        </p>

        {loadingForums ? (
          <div className="px-4 py-8">
            <Loader2 className="w-6 h-6 animate-spin text-purple-500 mx-auto" />
          </div>
        ) : (
          <div className="space-y-1">
            {forums.map((forum) => {
              const IconComponent = getCategoryIcon(forum.category);
              return (
                <div key={forum._id} className="relative group">
                  <button
                    onClick={() => {
                      setActiveForumId(forum._id);
                      isMobile && onClose();
                    }}
                    className={`sidebar-item w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm transition-all duration-300 ${
                      activeForumId === forum._id
                        ? "active text-white shadow-lg shadow-purple-500/30"
                        : "text-gray-600 hover:bg-purple-50"
                    }`}
                  >
                    <span className="text-lg">{forum.icon || "💬"}</span>
                    <div className="text-left flex-1 min-w-0">
                      <div className="font-medium truncate">{forum.name}</div>
                      <div
                        className={`text-xs truncate ${
                          activeForumId === forum._id
                            ? "text-white/70"
                            : "text-gray-400"
                        }`}
                      >
                        {forum.description}
                      </div>
                    </div>
                    <span
                      className={`text-xs px-2 py-1 rounded-full flex-shrink-0 ${
                        activeForumId === forum._id
                          ? "bg-white/20"
                          : "bg-gray-100"
                      }`}
                    >
                      {forum.threadCount || 0}
                    </span>
                  </button>

                  {/* Admin Edit Button */}
                  {isAdminUser && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onEditForum(forum);
                      }}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-lg bg-white shadow-md opacity-0 group-hover:opacity-100 transition-opacity hover:bg-gray-50"
                    >
                      <Edit3 size={14} className="text-gray-500" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}

        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3 mt-6 px-3">
          Quick Actions
        </p>

        <div className="space-y-1">
          <button className="sidebar-item w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-gray-600 hover:bg-purple-50 transition-all duration-300">
            <Bookmark size={18} />
            <span>Saved Threads</span>
          </button>
          <button className="sidebar-item w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-gray-600 hover:bg-purple-50 transition-all duration-300">
            <Clock size={18} />
            <span>Recent Activity</span>
          </button>
          <button className="sidebar-item w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-gray-600 hover:bg-purple-50 transition-all duration-300">
            <Settings size={18} />
            <span>Settings</span>
          </button>
        </div>
      </nav>

      {/* User Profile Section */}
      <div className="p-4 border-t border-gray-100 bg-gradient-to-br from-purple-50 to-violet-50">
        <div className="flex items-center gap-3 p-3 rounded-xl bg-white shadow-sm">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-purple-600 to-violet-600 flex items-center justify-center text-white font-bold shadow-lg shadow-purple-500/20">
            {user?.name?.[0] ?? "U"}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold text-gray-800 truncate">
              {user?.name ?? "Student User"}
            </p>
            <p className="text-xs text-gray-500 capitalize">
              {user?.role ?? "Member"}
            </p>
          </div>
          <button className="p-2 rounded-lg hover:bg-gray-100 transition-colors">
            <LogOut size={16} className="text-gray-400" />
          </button>
        </div>
      </div>
    </>
  );

  if (isMobile) {
    return (
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 z-40 lg:hidden"
              onClick={onClose}
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed left-0 top-0 w-72 bg-white h-full z-50 flex flex-col shadow-2xl lg:hidden"
            >
              {sidebarContent}
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    );
  }

  return (
    <aside className="hidden lg:flex w-72 bg-white border-r border-gray-100 h-screen fixed left-0 top-0 flex-col z-30">
      {sidebarContent}
    </aside>
  );
};

// ============ STATS CARD ============
const StatsCard = ({ icon: Icon, label, value, trend, color }) => (
  <motion.div
    whileHover={{ y: -2, scale: 1.02 }}
    className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm hover:shadow-lg transition-all duration-300"
  >
    <div className="flex items-center justify-between">
      <div
        className={`w-12 h-12 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center shadow-lg`}
      >
        <Icon size={22} className="text-white" />
      </div>
      {trend && (
        <span className="text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded-full">
          {trend}
        </span>
      )}
    </div>
    <div className="mt-4">
      <p className="text-2xl font-bold text-gray-800">{value}</p>
      <p className="text-sm text-gray-500 mt-1">{label}</p>
    </div>
  </motion.div>
);

// ============ THREAD CARD ============
const ThreadCard = ({ thread, onOpen, onVote, onReport, votingThreadId }) => {
  const authorName = thread.author?.name || "Anonymous";
  const authorAvatar = thread.author?.avatar;

  return (
    <motion.div
      whileHover={{ y: -4 }}
      className="card-hover bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-xl hover:shadow-purple-500/10 transition-all duration-300 overflow-hidden"
    >
      <div className="p-5">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-3">
            {authorAvatar ? (
              <img
                src={authorAvatar}
                alt={authorName}
                className="w-10 h-10 rounded-xl object-cover shadow-md"
              />
            ) : (
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-violet-500 flex items-center justify-center text-white text-sm font-bold shadow-md">
                {authorName[0]}
              </div>
            )}
            <div>
              <p className="font-semibold text-gray-800 text-sm">
                {authorName}
              </p>
              <p className="text-xs text-gray-400">
                {new Date(thread.createdAt).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </p>
            </div>
          </div>
          {thread.isPinned && (
            <span className="px-2 py-1 bg-amber-100 text-amber-700 text-xs rounded-full font-medium">
              📌 Pinned
            </span>
          )}
        </div>

        {/* Content */}
        <h3
          className="font-bold text-gray-800 text-lg leading-tight mb-2 line-clamp-2 hover:text-purple-600 transition-colors cursor-pointer"
          onClick={() => onOpen(thread)}
        >
          {thread.title}
        </h3>
        <p className="text-sm text-gray-500 leading-relaxed line-clamp-2 mb-3">
          {thread.content}
        </p>

        {/* Tags */}
        {thread.tags && thread.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-3">
            {thread.tags.slice(0, 3).map((tag, idx) => (
              <span
                key={idx}
                className="px-2 py-0.5 bg-purple-50 text-purple-600 text-xs rounded-full"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}

        {/* Stats */}
        <div className="flex items-center gap-4 text-sm text-gray-400 mb-4">
          <span className="flex items-center gap-1.5">
            <Eye size={14} /> {thread.views || 0}
          </span>
          <span className="flex items-center gap-1.5">
            <MessageSquare size={14} /> {thread.replies?.length || 0}
          </span>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between pt-4 border-t border-gray-100">
          <div className="flex items-center gap-2">
            <button
              onClick={() => onVote(thread._id, "upvote")}
              disabled={votingThreadId === thread._id}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-green-50 text-green-600 hover:bg-green-100 transition-colors text-sm font-medium disabled:opacity-50"
            >
              {votingThreadId === thread._id ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <ThumbsUp size={14} />
              )}
              {thread.upvotes?.length || 0}
            </button>
            <button
              onClick={() => onVote(thread._id, "downvote")}
              disabled={votingThreadId === thread._id}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-50 text-red-500 hover:bg-red-100 transition-colors text-sm font-medium disabled:opacity-50"
            >
              <ThumbsDown size={14} /> {thread.downvotes?.length || 0}
            </button>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => onOpen(thread)}
              className="px-4 py-1.5 rounded-lg bg-gradient-to-r from-purple-600 to-violet-600 text-white text-sm font-medium hover:shadow-lg hover:shadow-purple-500/25 transition-all duration-300"
            >
              View
            </button>
            <button
              onClick={() => onReport(thread)}
              className="p-1.5 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
            >
              <AlertOctagon size={14} className="text-gray-400" />
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

// ============ THREAD VIEW (DETAIL) ============
const ThreadView = ({
  thread,
  onClose,
  onReplySubmit,
  onVote,
  onVoteReply,
  onDelete,
  isAdminUser,
  submittingReply,
  votingThreadId,
}) => {
  const [reply, setReply] = useState("");
  if (!thread) return null;

  const authorName = thread.author?.name || "Anonymous";
  const authorAvatar = thread.author?.avatar;

  const handleSubmit = () => {
    if (reply.trim()) {
      onReplySubmit(thread._id, reply);
      setReply("");
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden"
    >
      {/* Header */}
      <div className="p-5 border-b border-gray-100 bg-gradient-to-r from-purple-50 to-violet-50">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              {thread.isPinned && <span className="text-amber-500">📌</span>}
              {thread.isLocked && <span className="text-red-500">🔒</span>}
            </div>
            <h3 className="text-xl font-bold text-gray-800 leading-tight mb-2">
              {thread.title}
            </h3>
            <div className="flex items-center gap-3">
              {authorAvatar ? (
                <img
                  src={authorAvatar}
                  alt={authorName}
                  className="w-8 h-8 rounded-lg object-cover"
                />
              ) : (
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-violet-500 flex items-center justify-center text-white text-xs font-bold">
                  {authorName[0]}
                </div>
              )}
              <div>
                <p className="text-sm font-medium text-gray-700">
                  {authorName}
                </p>
                <p className="text-xs text-gray-400">
                  {new Date(thread.createdAt).toLocaleString()}
                </p>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => onVote(thread._id, "upvote")}
              disabled={votingThreadId === thread._id}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-gray-200 text-green-600 hover:bg-green-50 transition-colors text-sm font-medium disabled:opacity-50"
            >
              {votingThreadId === thread._id ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <ThumbsUp size={16} />
              )}
              {thread.upvotes?.length || 0}
            </button>
            <button
              onClick={() => onVote(thread._id, "downvote")}
              disabled={votingThreadId === thread._id}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-gray-200 text-red-500 hover:bg-red-50 transition-colors text-sm font-medium disabled:opacity-50"
            >
              <ThumbsDown size={16} /> {thread.downvotes?.length || 0}
            </button>
            {isAdminUser && (
              <button
                onClick={() => onDelete(thread._id)}
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition-colors text-sm font-medium"
              >
                <Trash size={16} />
              </button>
            )}
            <button
              onClick={onClose}
              className="p-2 rounded-lg bg-white border border-gray-200 hover:bg-gray-50 transition-colors"
            >
              <X size={18} className="text-gray-500" />
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-5">
        <p className="text-gray-600 leading-relaxed whitespace-pre-wrap">
          {thread.content}
        </p>

        {/* Tags */}
        {thread.tags && thread.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-4">
            {thread.tags.map((tag, idx) => (
              <span
                key={idx}
                className="px-3 py-1 bg-purple-50 text-purple-600 text-sm rounded-full flex items-center gap-1"
              >
                <Tag size={12} /> {tag}
              </span>
            ))}
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex items-center gap-3 mt-4 pt-4 border-t border-gray-100">
          <button className="flex items-center gap-2 text-sm text-gray-500 hover:text-purple-600 transition-colors">
            <Heart size={16} /> Like
          </button>
          <button className="flex items-center gap-2 text-sm text-gray-500 hover:text-purple-600 transition-colors">
            <Bookmark size={16} /> Save
          </button>
          <button className="flex items-center gap-2 text-sm text-gray-500 hover:text-purple-600 transition-colors">
            <Share2 size={16} /> Share
          </button>
        </div>
      </div>

      {/* Replies Section */}
      <div className="p-5 bg-gray-50 border-t border-gray-100">
        <h4 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
          <MessageSquare size={18} className="text-purple-600" />
          Replies ({thread.replies?.length || 0})
        </h4>

        <div className="space-y-3 mb-4 max-h-64 overflow-y-auto">
          {thread.replies && thread.replies.length > 0 ? (
            thread.replies.map((r) => {
              const replyAuthor = r.author?.name || "Anonymous";
              const replyAvatar = r.author?.avatar;
              return (
                <motion.div
                  key={r._id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-4 rounded-xl bg-white border border-gray-100 shadow-sm"
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-3">
                      {replyAvatar ? (
                        <img
                          src={replyAvatar}
                          alt={replyAuthor}
                          className="w-8 h-8 rounded-lg object-cover"
                        />
                      ) : (
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-400 to-violet-400 flex items-center justify-center text-white text-xs font-bold">
                          {replyAuthor[0]}
                        </div>
                      )}
                      <div>
                        <p className="text-sm font-medium text-gray-700">
                          {replyAuthor}
                        </p>
                        <p className="text-xs text-gray-400">
                          {new Date(r.createdAt).toLocaleString()}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => onVoteReply(thread._id, r._id, "upvote")}
                        className="p-1 rounded hover:bg-green-50 text-green-600 transition-colors"
                      >
                        <ThumbsUp size={12} />
                      </button>
                      <span className="text-xs text-gray-500">
                        {r.upvotes?.length || 0}
                      </span>
                      <button
                        onClick={() =>
                          onVoteReply(thread._id, r._id, "downvote")
                        }
                        className="p-1 rounded hover:bg-red-50 text-red-500 transition-colors"
                      >
                        <ThumbsDown size={12} />
                      </button>
                    </div>
                  </div>
                  <p className="text-sm text-gray-600 ml-11">{r.content}</p>
                </motion.div>
              );
            })
          ) : (
            <div className="text-center py-8">
              <MessageSquare size={40} className="text-gray-300 mx-auto mb-3" />
              <p className="text-sm text-gray-500">
                No replies yet. Be the first to respond!
              </p>
            </div>
          )}
        </div>

        {/* Reply Input */}
        {!thread.isLocked && (
          <div className="flex gap-3">
            <input
              value={reply}
              onChange={(e) => setReply(e.target.value)}
              placeholder="Write a thoughtful reply..."
              className="flex-1 px-4 py-3 border border-gray-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-400 transition-all duration-300 text-sm"
              onKeyDown={(e) =>
                e.key === "Enter" && !e.shiftKey && handleSubmit()
              }
            />
            <button
              onClick={handleSubmit}
              disabled={submittingReply || !reply.trim()}
              className="inline-flex items-center gap-2 px-5 py-3 bg-gradient-to-r from-purple-600 to-violet-600 text-white rounded-xl shadow-lg shadow-purple-500/25 hover:shadow-xl hover:shadow-purple-500/30 transition-all duration-300 font-medium text-sm disabled:opacity-50"
            >
              {submittingReply ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <Send size={16} />
              )}
              Reply
            </button>
          </div>
        )}

        {thread.isLocked && (
          <div className="text-center py-4 bg-amber-50 rounded-xl">
            <p className="text-sm text-amber-700">
              🔒 This thread is locked. No new replies allowed.
            </p>
          </div>
        )}
      </div>
    </motion.div>
  );
};

// ============ EMPTY THREAD STATE ============
const EmptyThreadState = ({ onNewThread }) => (
  <motion.div
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8 text-center"
  >
    <div className="w-20 h-20 bg-gradient-to-br from-purple-100 to-violet-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
      <FileText size={32} className="text-purple-500" />
    </div>
    <h3 className="font-bold text-gray-800 mb-2">Select a Thread</h3>
    <p className="text-sm text-gray-500 mb-4">
      Choose a thread from the list to view details and join the discussion
    </p>
    <button
      onClick={onNewThread}
      className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-purple-600 to-violet-600 text-white rounded-xl shadow-lg shadow-purple-500/25 hover:shadow-xl transition-all duration-300 font-medium text-sm"
    >
      <Plus size={16} /> Create New Thread
    </button>
  </motion.div>
);

// ============ CREATE/EDIT FORUM MODAL (Admin Only) ============
const ForumModal = ({ isOpen, onClose, onSubmit, forum = null, loading }) => {
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    category: "General",
    icon: "💬",
  });

  useEffect(() => {
    if (forum) {
      setFormData({
        name: forum.name || "",
        description: forum.description || "",
        category: forum.category || "General",
        icon: forum.icon || "💬",
      });
    } else {
      setFormData({
        name: "",
        description: "",
        category: "General",
        icon: "💬",
      });
    }
  }, [forum, isOpen]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden"
      >
        <div className="p-6 border-b border-gray-100 bg-gradient-to-r from-purple-50 to-violet-50">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-600 to-violet-600 flex items-center justify-center">
                <MessageSquare size={20} className="text-white" />
              </div>
              <div>
                <h4 className="font-bold text-gray-800">
                  {forum ? "Edit Forum" : "Create New Forum"}
                </h4>
                <p className="text-xs text-gray-500">Admin only action</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-white/50 transition-colors"
            >
              <X size={18} className="text-gray-500" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Forum Name
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-400 transition-all"
              placeholder="Enter forum name"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description
            </label>
            <textarea
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-400 transition-all resize-none"
              rows={3}
              placeholder="Describe this forum"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Category
            </label>
            <select
              value={formData.category}
              onChange={(e) =>
                setFormData({ ...formData, category: e.target.value })
              }
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-400 transition-all bg-white"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Icon
            </label>
            <div className="flex flex-wrap gap-2">
              {FORUM_ICONS.map((icon) => (
                <button
                  key={icon}
                  type="button"
                  onClick={() => setFormData({ ...formData, icon })}
                  className={`w-10 h-10 rounded-xl text-xl flex items-center justify-center transition-all ${
                    formData.icon === icon
                      ? "bg-purple-100 border-2 border-purple-500"
                      : "bg-gray-50 border border-gray-200 hover:bg-gray-100"
                  }`}
                >
                  {icon}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl border border-gray-200 text-gray-600 font-medium text-sm hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-violet-600 text-white font-medium text-sm shadow-lg shadow-purple-500/25 hover:shadow-xl transition-all duration-300 disabled:opacity-50 flex items-center gap-2"
            >
              {loading && <Loader2 size={16} className="animate-spin" />}
              {forum ? "Update Forum" : "Create Forum"}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

// ============ CREATE THREAD MODAL ============
const ThreadModal = ({ isOpen, onClose, onSubmit, forums, loading }) => {
  const [formData, setFormData] = useState({
    title: "",
    content: "",
    forumId: "",
    tags: "",
  });

  useEffect(() => {
    if (forums.length > 0 && !formData.forumId) {
      setFormData((prev) => ({ ...prev, forumId: forums[0]._id }));
    }
  }, [forums]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const tagsArray = formData.tags
      .split(",")
      .map((t) => t.trim())
      .filter((t) => t);
    onSubmit({
      title: formData.title,
      content: formData.content,
      forumId: formData.forumId,
      tags: tagsArray,
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="w-full max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden"
      >
        <div className="p-6 border-b border-gray-100 bg-gradient-to-r from-purple-50 to-violet-50">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-600 to-violet-600 flex items-center justify-center">
                <FileText size={20} className="text-white" />
              </div>
              <div>
                <h4 className="font-bold text-gray-800">Create New Thread</h4>
                <p className="text-xs text-gray-500">Start a discussion</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-white/50 transition-colors"
            >
              <X size={18} className="text-gray-500" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Forum
            </label>
            <select
              value={formData.forumId}
              onChange={(e) =>
                setFormData({ ...formData, forumId: e.target.value })
              }
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-400 transition-all bg-white"
              required
            >
              {forums.map((forum) => (
                <option key={forum._id} value={forum._id}>
                  {forum.icon} {forum.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Thread Title
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) =>
                setFormData({ ...formData, title: e.target.value })
              }
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-400 transition-all"
              placeholder="What's your question or topic?"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Content
            </label>
            <textarea
              value={formData.content}
              onChange={(e) =>
                setFormData({ ...formData, content: e.target.value })
              }
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-400 transition-all resize-none"
              rows={5}
              placeholder="Describe your topic in detail..."
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tags (comma separated)
            </label>
            <input
              type="text"
              value={formData.tags}
              onChange={(e) =>
                setFormData({ ...formData, tags: e.target.value })
              }
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-400 transition-all"
              placeholder="e.g., javascript, react, beginner"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl border border-gray-200 text-gray-600 font-medium text-sm hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-violet-600 text-white font-medium text-sm shadow-lg shadow-purple-500/25 hover:shadow-xl transition-all duration-300 disabled:opacity-50 flex items-center gap-2"
            >
              {loading && <Loader2 size={16} className="animate-spin" />}
              Create Thread
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

// ============ REPORT MODAL ============
const ReportModal = ({ open, onClose, onSubmit, target }) => {
  const [reason, setReason] = useState("");

  useEffect(() => {
    if (!open) setReason("");
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden"
      >
        <div className="p-6 border-b border-gray-100 bg-gradient-to-r from-red-50 to-orange-50">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center">
                <AlertOctagon size={20} className="text-red-600" />
              </div>
              <div>
                <h4 className="font-bold text-gray-800">Report Content</h4>
                <p className="text-xs text-gray-500">
                  Help us keep the community safe
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-white/50 transition-colors"
            >
              <X size={18} className="text-gray-500" />
            </button>
          </div>
        </div>

        <div className="p-6">
          <p className="text-sm text-gray-600 mb-4">
            Please explain the reason for reporting this content. Our moderation
            team will review it within 24 hours.
          </p>
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="w-full p-4 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-400 transition-all duration-300 text-sm resize-none"
            rows={4}
            placeholder="Describe the issue..."
          />
        </div>

        <div className="p-6 border-t border-gray-100 bg-gray-50 flex items-center justify-end gap-3">
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl border border-gray-200 text-gray-600 font-medium text-sm hover:bg-white transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={() => {
              onSubmit(target, reason);
              onClose();
            }}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-red-500 to-orange-500 text-white font-medium text-sm shadow-lg shadow-red-500/25 hover:shadow-xl transition-all duration-300"
          >
            Submit Report
          </button>
        </div>
      </motion.div>
    </div>
  );
};

// ============ CHAT PANEL (Placeholder for next integration) ============

// ============ MAIN COMPONENT ============
export default function ChatForum() {
  // User state
  const [user, setUser] = useState({
    id: "me",
    name: localStorage.getItem("userName") || "User",
    role: getUserRole() || "student",
  });
  const isAdminUser = isAdmin();

  // Data state
  const [forums, setForums] = useState([]);
  const [threads, setThreads] = useState([]);
  const [selectedThread, setSelectedThread] = useState(null);
  const [activeForumId, setActiveForumId] = useState("all");
  const [search, setSearch] = useState("");
  const [pagination, setPagination] = useState({
    total: 0,
    pages: 1,
    current: 1,
    limit: 20,
  });

  // Loading states
  const [loadingForums, setLoadingForums] = useState(true);
  const [loadingThreads, setLoadingThreads] = useState(false);
  const [loadingThread, setLoadingThread] = useState(false);
  const [submittingReply, setSubmittingReply] = useState(false);
  const [votingThreadId, setVotingThreadId] = useState(null);
  const [creatingForum, setCreatingForum] = useState(false);
  const [creatingThread, setCreatingThread] = useState(false);

  // UI state
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [showForumModal, setShowForumModal] = useState(false);
  const [showThreadModal, setShowThreadModal] = useState(false);
  const [editingForum, setEditingForum] = useState(null);
  const [reportTarget, setReportTarget] = useState(null);
  const [showReport, setShowReport] = useState(false);

  // Toast state
  const [toast, setToast] = useState(null);

  const showToast = (message, type = "error") => {
    setToast({ message, type });
  };

  // Check for mobile viewport
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 1024);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // Fetch all forums on mount
  useEffect(() => {
    fetchForums();
  }, []);

  // Fetch threads when forum changes
  useEffect(() => {
    if (activeForumId && activeForumId !== "all") {
      fetchForumThreads(activeForumId);
    } else if (activeForumId === "all") {
      // For "all", we'll show threads from all forums
      fetchAllThreads();
    }
  }, [activeForumId, pagination.current]);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      if (search.trim()) {
        handleSearch(search);
      } else if (activeForumId !== "all") {
        fetchForumThreads(activeForumId);
      } else {
        fetchAllThreads();
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [search]);

  // ============ API HANDLERS ============

  const fetchForums = async () => {
    setLoadingForums(true);
    try {
      const data = await getAllForums();
      setForums(data.forums || []);
    } catch (error) {
      showToast(error.message || "Failed to fetch forums");
    } finally {
      setLoadingForums(false);
    }
  };

  const fetchForumThreads = async (forumId, page = 1) => {
    setLoadingThreads(true);
    try {
      const data = await getForumById(forumId, page, 20);
      setThreads(data.threads || []);
      setPagination(
        data.pagination || { total: 0, pages: 1, current: 1, limit: 20 }
      );
    } catch (error) {
      showToast(error.message || "Failed to fetch threads");
    } finally {
      setLoadingThreads(false);
    }
  };

  const fetchAllThreads = async () => {
    setLoadingThreads(true);
    try {
      // Fetch threads from all forums
      const allThreads = [];
      for (const forum of forums) {
        const data = await getForumById(forum._id, 1, 10);
        if (data.threads) {
          allThreads.push(...data.threads);
        }
      }
      // Sort by latest activity
      allThreads.sort(
        (a, b) => new Date(b.lastActivity) - new Date(a.lastActivity)
      );
      setThreads(allThreads.slice(0, 20));
    } catch (error) {
      showToast(error.message || "Failed to fetch threads");
    } finally {
      setLoadingThreads(false);
    }
  };

  const handleSearch = async (query) => {
    if (!query.trim()) return;
    setLoadingThreads(true);
    try {
      const forumId = activeForumId !== "all" ? activeForumId : "";
      const data = await searchThreads(
        query,
        forumId,
        "",
        pagination.current,
        20
      );
      setThreads(data.threads || []);
      setPagination(
        data.pagination || { total: 0, pages: 1, current: 1, limit: 20 }
      );
    } catch (error) {
      showToast(error.message || "Search failed");
    } finally {
      setLoadingThreads(false);
    }
  };

  const handleOpenThread = async (thread) => {
    setLoadingThread(true);
    try {
      const data = await getThreadById(thread._id);
      setSelectedThread(data.thread);
    } catch (error) {
      showToast(error.message || "Failed to load thread");
    } finally {
      setLoadingThread(false);
    }
  };

  const handleCloseThread = () => setSelectedThread(null);

  const handleVoteThread = async (threadId, voteType) => {
    setVotingThreadId(threadId);
    try {
      await voteOnThread(threadId, voteType);
      // Refresh thread data
      if (selectedThread && selectedThread._id === threadId) {
        const data = await getThreadById(threadId);
        setSelectedThread(data.thread);
      }
      // Update in list
      setThreads((prev) =>
        prev.map((t) => {
          if (t._id === threadId) {
            return {
              ...t,
              upvotes:
                voteType === "upvote"
                  ? [...(t.upvotes || []), user.id]
                  : t.upvotes,
              downvotes:
                voteType === "downvote"
                  ? [...(t.downvotes || []), user.id]
                  : t.downvotes,
            };
          }
          return t;
        })
      );
      showToast("Vote recorded!", "success");
    } catch (error) {
      showToast(error.message || "Failed to vote");
    } finally {
      setVotingThreadId(null);
    }
  };

  const handleVoteReply = async (threadId, replyId, voteType) => {
    try {
      await voteOnReply(threadId, replyId, voteType);
      // Refresh thread
      const data = await getThreadById(threadId);
      setSelectedThread(data.thread);
      showToast("Vote recorded!", "success");
    } catch (error) {
      showToast(error.message || "Failed to vote on reply");
    }
  };

  const handleReplySubmit = async (threadId, content) => {
    if (!content.trim()) {
      showToast("Reply cannot be empty");
      return;
    }
    setSubmittingReply(true);
    try {
      await replyToThread(threadId, content);
      // Refresh thread
      const data = await getThreadById(threadId);
      setSelectedThread(data.thread);
      showToast("Reply posted successfully!", "success");
    } catch (error) {
      showToast(error.message || "Failed to post reply");
    } finally {
      setSubmittingReply(false);
    }
  };

  const handleDeleteThread = async (threadId) => {
    if (!window.confirm("Are you sure you want to delete this thread?")) return;
    try {
      await deleteThread(threadId);
      setSelectedThread(null);
      setThreads((prev) => prev.filter((t) => t._id !== threadId));
      showToast("Thread deleted successfully!", "success");
    } catch (error) {
      showToast(error.message || "Failed to delete thread");
    }
  };

  const handleCreateForum = async (formData) => {
    setCreatingForum(true);
    try {
      if (editingForum) {
        await updateForum(editingForum._id, formData);
        showToast("Forum updated successfully!", "success");
      } else {
        await createForum(formData);
        showToast("Forum created successfully!", "success");
      }
      setShowForumModal(false);
      setEditingForum(null);
      fetchForums();
    } catch (error) {
      showToast(error.message || "Failed to save forum");
    } finally {
      setCreatingForum(false);
    }
  };

  const handleEditForum = (forum) => {
    setEditingForum(forum);
    setShowForumModal(true);
  };

  const handleCreateThread = async (formData) => {
    setCreatingThread(true);
    try {
      await createThread(formData);
      setShowThreadModal(false);
      showToast("Thread created successfully!", "success");
      // Refresh threads
      if (activeForumId === formData.forumId) {
        fetchForumThreads(activeForumId);
      } else {
        setActiveForumId(formData.forumId);
      }
    } catch (error) {
      showToast(error.message || "Failed to create thread");
    } finally {
      setCreatingThread(false);
    }
  };

  const handleReport = (target) => {
    setReportTarget(target);
    setShowReport(true);
  };

  const handleSubmitReport = (target, reason) => {
    // TODO: Integrate with backend report API
    console.log("Report submitted:", { target, reason });
    showToast("Report submitted. Our team will review it.", "success");
  };

  const handlePageChange = (page) => {
    setPagination((prev) => ({ ...prev, current: page }));
  };

  // Stats calculation
  const totalThreads = threads.length;
  const totalReplies = threads.reduce(
    (acc, t) => acc + (t.replies?.length || 0),
    0
  );

  return (
    <div
      className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50/30 to-violet-50/50"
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
        
        .card-hover { 
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); 
        }
        
        .sidebar-item { 
          transition: all 0.2s ease; 
        }
        
        .sidebar-item:hover { 
          background: rgba(124, 58, 237, 0.08); 
        }
        
        .sidebar-item.active { 
          background: linear-gradient(135deg, #7c3aed 0%, #a855f7 100%); 
        }
        
        .line-clamp-2 {
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        
        ::-webkit-scrollbar { width: 6px; height: 6px; }
        ::-webkit-scrollbar-track { background: #f1f5f9; border-radius: 10px; }
        ::-webkit-scrollbar-thumb { background: linear-gradient(135deg, #7c3aed 0%, #a855f7 100%); border-radius: 10px; }
        ::-webkit-scrollbar-thumb:hover { background: linear-gradient(135deg, #6d28d9 0%, #9333ea 100%); }
      `}</style>

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <Toast
            message={toast.message}
            type={toast.type}
            onClose={() => setToast(null)}
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <Sidebar
        forums={forums}
        activeForumId={activeForumId}
        setActiveForumId={setActiveForumId}
        user={user}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        isMobile={isMobile}
        loadingForums={loadingForums}
        isAdminUser={isAdminUser}
        onEditForum={handleEditForum}
      />

      {/* Main Content */}
      <main className="lg:ml-72 min-h-screen">
        <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
          {/* Top Bar */}
          <TopBar
            onSearch={setSearch}
            search={search}
            onMenuClick={() => setSidebarOpen(true)}
            isMobile={isMobile}
            onNewThread={() => setShowThreadModal(true)}
            isAdmin={isAdminUser}
            onNewForum={() => {
              setEditingForum(null);
              setShowForumModal(true);
            }}
          />

          {/* Stats Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <StatsCard
              icon={FileText}
              label="Total Forums"
              value={forums.length}
              color="from-purple-500 to-violet-500 shadow-purple-500/30"
            />
            <StatsCard
              icon={MessageSquare}
              label="Threads"
              value={totalThreads}
              trend="+12%"
              color="from-blue-500 to-cyan-500 shadow-blue-500/30"
            />
            <StatsCard
              icon={Users}
              label="Replies"
              value={totalReplies}
              color="from-emerald-500 to-teal-500 shadow-emerald-500/30"
            />
            <StatsCard
              icon={TrendingUp}
              label="Active Today"
              value={
                threads.filter(
                  (t) =>
                    new Date(t.lastActivity) > new Date(Date.now() - 86400000)
                ).length
              }
              color="from-orange-500 to-amber-500 shadow-orange-500/30"
            />
          </div>

          {/* Main Grid */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            {/* Left Column - Threads List */}
            <div className="xl:col-span-2 space-y-6">
              {/* Filter Bar */}
              <div className="flex items-center justify-between bg-white rounded-2xl p-4 border border-gray-100 shadow-sm">
                <div className="flex items-center gap-2">
                  <button className="px-4 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-violet-600 text-white text-sm font-medium shadow-lg shadow-purple-500/25">
                    Latest
                  </button>
                  <button className="px-4 py-2 rounded-xl text-gray-600 text-sm font-medium hover:bg-gray-100 transition-colors">
                    Popular
                  </button>
                  <button className="px-4 py-2 rounded-xl text-gray-600 text-sm font-medium hover:bg-gray-100 transition-colors">
                    Unanswered
                  </button>
                </div>
                <button className="flex items-center gap-2 px-4 py-2 rounded-xl border border-gray-200 text-gray-600 text-sm font-medium hover:bg-gray-50 transition-colors">
                  <Filter size={16} /> Filter
                </button>
              </div>

              {/* Threads Grid */}
              {loadingThreads ? (
                <LoadingSpinner text="Loading threads..." />
              ) : threads.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {threads.map((t) => (
                    <ThreadCard
                      key={t._id}
                      thread={t}
                      onOpen={handleOpenThread}
                      onVote={handleVoteThread}
                      onReport={(th) => handleReport({ ...th, type: "thread" })}
                      votingThreadId={votingThreadId}
                    />
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 bg-white rounded-2xl border border-gray-100">
                  <Search size={48} className="text-gray-300 mx-auto mb-4" />
                  <h3 className="font-bold text-gray-800 mb-2">
                    No threads found
                  </h3>
                  <p className="text-sm text-gray-500 mb-4">
                    {activeForumId === "all"
                      ? "Be the first to start a discussion!"
                      : "No threads in this forum yet. Start one!"}
                  </p>
                  <button
                    onClick={() => setShowThreadModal(true)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-purple-600 to-violet-600 text-white rounded-xl shadow-lg shadow-purple-500/25 hover:shadow-xl transition-all duration-300 font-medium text-sm"
                  >
                    <Plus size={16} /> Create Thread
                  </button>
                </div>
              )}

              {/* Pagination */}
              {pagination.pages > 1 && (
                <div className="flex items-center justify-between bg-white rounded-2xl p-4 border border-gray-100 shadow-sm">
                  <p className="text-sm text-gray-500">
                    Showing page{" "}
                    <span className="font-semibold text-gray-700">
                      {pagination.current}
                    </span>{" "}
                    of{" "}
                    <span className="font-semibold text-gray-700">
                      {pagination.pages}
                    </span>
                  </p>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() =>
                        handlePageChange(Number(pagination.current) - 1)
                      }
                      disabled={Number(pagination.current) <= 1}
                      className="p-2 rounded-xl border border-gray-200 hover:bg-gray-50 transition-colors disabled:opacity-50"
                    >
                      <ChevronLeft size={18} className="text-gray-500" />
                    </button>
                    {Array.from(
                      { length: Math.min(5, pagination.pages) },
                      (_, i) => i + 1
                    ).map((page) => (
                      <button
                        key={page}
                        onClick={() => handlePageChange(page)}
                        className={`w-10 h-10 rounded-xl font-medium transition-colors ${
                          Number(pagination.current) === page
                            ? "bg-gradient-to-r from-purple-600 to-violet-600 text-white shadow-lg shadow-purple-500/25"
                            : "border border-gray-200 text-gray-600 hover:bg-gray-50"
                        }`}
                      >
                        {page}
                      </button>
                    ))}
                    <button
                      onClick={() =>
                        handlePageChange(Number(pagination.current) + 1)
                      }
                      disabled={Number(pagination.current) >= pagination.pages}
                      className="p-2 rounded-xl border border-gray-200 hover:bg-gray-50 transition-colors disabled:opacity-50"
                    >
                      <ChevronRight size={18} className="text-gray-500" />
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Right Column - Thread View & Chat */}
            <div className="space-y-6">
              <AnimatePresence mode="wait">
                {loadingThread ? (
                  <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8">
                    <LoadingSpinner text="Loading thread..." />
                  </div>
                ) : selectedThread ? (
                  <ThreadView
                    key="thread-view"
                    thread={selectedThread}
                    onClose={handleCloseThread}
                    onReplySubmit={handleReplySubmit}
                    onVote={handleVoteThread}
                    onVoteReply={handleVoteReply}
                    onDelete={handleDeleteThread}
                    isAdminUser={isAdminUser}
                    submittingReply={submittingReply}
                    votingThreadId={votingThreadId}
                  />
                ) : (
                  <EmptyThreadState
                    key="empty-state"
                    onNewThread={() => setShowThreadModal(true)}
                  />
                )}
              </AnimatePresence>

              <ChatPanel />
              {/* // onOpenConversation={(conv) => showToast(`Opening conversation with ${conv.with.name}...`, "info")} */}
            </div>
          </div>
        </div>
      </main>

      {/* Modals */}
      <AnimatePresence>
        {showForumModal && (
          <ForumModal
            isOpen={showForumModal}
            onClose={() => {
              setShowForumModal(false);
              setEditingForum(null);
            }}
            onSubmit={handleCreateForum}
            forum={editingForum}
            loading={creatingForum}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showThreadModal && (
          <ThreadModal
            isOpen={showThreadModal}
            onClose={() => setShowThreadModal(false)}
            onSubmit={handleCreateThread}
            forums={forums}
            loading={creatingThread}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showReport && (
          <ReportModal
            open={showReport}
            onClose={() => setShowReport(false)}
            onSubmit={handleSubmitReport}
            target={reportTarget}
          />
        )}
      </AnimatePresence>

      {/* Mobile FAB */}
      {isMobile && (
        <motion.button
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          onClick={() => setShowThreadModal(true)}
          className="fixed bottom-6 right-6 w-14 h-14 bg-gradient-to-r from-purple-600 to-violet-600 rounded-2xl shadow-2xl shadow-purple-500/40 flex items-center justify-center text-white z-40"
        >
          <Plus size={24} />
        </motion.button>
      )}
    </div>
  );
}
