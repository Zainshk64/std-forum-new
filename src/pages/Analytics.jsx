import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  LayoutDashboard,
  Users,
  Shield,
  BarChart3,
  FileText,
  AlertTriangle,
  Clock,
  CheckCircle,
  Ban,
  TrendingUp,
  MessageSquare,
  Star,
  Calendar,
  Search,
  Eye,
  RefreshCw,
  ArrowLeft,
  Sparkles,
  Home,
  MessageCircle,
  Flag,
  Briefcase,
  FileCheck,
} from "lucide-react";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart,
} from "recharts";
import { Link } from "react-router";

// Axios instance matching Admin.jsx pattern
const createApiInstance = () => {
  const api = axios.create({
    baseURL: "https://std-backend-production.up.railway.app/api",
    withCredentials: true,
  });
  api.interceptors.request.use((config) => {
    const token = localStorage.getItem("authToken");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  });
  return api;
};

const api = createApiInstance();

// Standalone Report Modal Component (prevents re-renders)
const ReportModal = React.memo(({ isOpen, report, onClose, onResolve }) => {
  const [action, setAction] = useState("none");
  const [notes, setNotes] = useState("");

  // Reset form when modal opens with new report
  useEffect(() => {
    if (isOpen && report) {
      setAction("none");
      setNotes("");
    }
  }, [isOpen, report?._id]);

  if (!isOpen || !report) return null;

  const handleSubmit = () => {
    onResolve(action, notes);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto p-8">
        <div className="mb-6">
          <h2 className="text-3xl font-bold mb-2">Report Details</h2>
          <p className="text-gray-600">Review and take action on this report</p>
        </div>

        <div className="space-y-6">
          {/* Reporter Info */}
          <div className="bg-blue-50 border-2 border-blue-200 rounded-xl p-4">
            <h3 className="font-bold mb-2 text-blue-900">Reporter</h3>
            <p>
              <strong>Username:</strong>{" "}
              {report.report?.reporter?.username || "Unknown"}
            </p>
            <p>
              <strong>Email:</strong> {report.report?.reporter?.email || "N/A"}
            </p>
          </div>

          {/* Reported User Info */}
          <div className="bg-red-50 border-2 border-red-200 rounded-xl p-4">
            <h3 className="font-bold mb-2 text-red-900">Reported User</h3>
            <p>
              <strong>Username:</strong>{" "}
              {report.report?.reportedUser?.username || "Unknown"}
            </p>
            <p>
              <strong>Email:</strong>{" "}
              {report.report?.reportedUser?.email || "N/A"}
            </p>
            <p>
              <strong>Status:</strong>{" "}
              <span className="px-2 py-1 bg-gray-200 rounded">
                {report.report?.reportedUser?.status || "active"}
              </span>
            </p>
            <p>
              <strong>Warnings:</strong>{" "}
              {report.report?.reportedUser?.warnings?.length || 0}
            </p>
          </div>

          {/* Report Content */}
          {report.content && (
            <div className="bg-yellow-50 border-2 border-yellow-200 rounded-xl p-4">
              <h3 className="font-bold mb-2 text-yellow-900">
                Reported Content
              </h3>
              <p className="text-sm">
                {report.content.content ||
                  report.content.title ||
                  "Content unavailable"}
              </p>
            </div>
          )}

          {/* Moderation Action */}
          <div className="bg-purple-50 border-2 border-purple-200 rounded-xl p-4">
            <label className="block font-bold mb-2">Moderation Action</label>
            <select
              value={action}
              onChange={(e) => setAction(e.target.value)}
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl mb-4"
            >
              <option value="none">No Action</option>
              <option value="warning">Issue Warning</option>
              <option value="content_removed">Remove Content</option>
              <option value="user_suspended">Suspend User (7 days)</option>
              <option value="user_banned">Ban User</option>
            </select>

            <label className="block font-bold mb-2">Moderator Notes</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl"
              rows="3"
              placeholder="Enter your notes about this decision..."
            />
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4 pt-4">
            <button
              onClick={handleSubmit}
              className="flex-1 px-6 py-3 bg-gradient-to-r from-purple-600 to-purple-700 text-white rounded-xl font-bold hover:from-purple-700 hover:to-purple-800"
            >
              Resolve Report
            </button>
            <button
              onClick={onClose}
              className="px-6 py-3 bg-gray-200 text-gray-700 rounded-xl font-bold hover:bg-gray-300"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
});

export default function Analytics() {
  const [activeView, setActiveView] = useState("dashboard");
  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState("");
  const [error, setError] = useState("");
  const [statistics, setStatistics] = useState(null);
  const [jobStats, setJobStats] = useState(null);
  const [applicationStats, setApplicationStats] = useState(null);
  const [reports, setReports] = useState([]);
  const [users, setUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterRole, setFilterRole] = useState("all");
  const [sortBy, setSortBy] = useState("-joinedDate");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(20);
  const [totalUsers, setTotalUsers] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [warnModal, setWarnModal] = useState({
    show: false,
    userId: null,
    username: "",
  });
  const [warnReason, setWarnReason] = useState("");

  // Reports states
  const [reportStatus, setReportStatus] = useState("pending");
  const [reportsPage, setReportsPage] = useState(1);
  const [totalReports, setTotalReports] = useState(0);
  const [totalReportsPages, setTotalReportsPages] = useState(0);
  const [selectedReport, setSelectedReport] = useState(null);
  const [reportModal, setReportModal] = useState(false);
  const [reportAction, setReportAction] = useState("none");
  const [moderatorNotes, setModeratorNotes] = useState("");

  // Content Moderation states
  const [threads, setThreads] = useState([]);
  const [messages, setMessages] = useState([]);
  const [contentSearch, setContentSearch] = useState("");
  const [threadsPage, setThreadsPage] = useState(1);
  const [totalThreads, setTotalThreads] = useState(0);
  const [totalThreadsPages, setTotalThreadsPages] = useState(0);
  const [messagesPage, setMessagesPage] = useState(1);
  const [totalMessages, setTotalMessages] = useState(0);
  const [totalMessagesPages, setTotalMessagesPages] = useState(0);
  const [moderationView, setModerationView] = useState("threads"); // 'threads' or 'messages'
  const [deleteModal, setDeleteModal] = useState({
    show: false,
    type: "",
    id: null,
    title: "",
  });
  const [deleteReason, setDeleteReason] = useState("");

  const [dateRange, setDateRange] = useState({ start: "", end: "" });

  // Fetch dashboard statistics
  const fetchStatistics = async () => {
    setLoading(true);
    try {
      const params = {};
      if (dateRange.start) params.startDate = dateRange.start;
      if (dateRange.end) params.endDate = dateRange.end;

      const response = await api.get("/admin/stats", { params });
      setStatistics(response.data.statistics);
      setError(""); // Clear any previous errors
    } catch (err) {
      console.error("Failed to fetch statistics:", err);
      setError(
        err.response?.status === 403
          ? "Access denied. Please login as admin."
          : "Failed to load statistics. Please check your connection."
      );
      setStatistics(null);
    } finally {
      setLoading(false);
    }
  };

  // Fetch users with pagination, filtering, sorting
  const fetchUsers = async () => {
    setLoading(true);
    try {
      const params = {
        page: currentPage,
        limit: itemsPerPage,
        sort: sortBy,
      };
      if (filterStatus !== "all") params.status = filterStatus;
      if (filterRole !== "all") params.role = filterRole;
      if (searchTerm) params.search = searchTerm;

      const response = await api.get("/admin/users", { params });
      setUsers(response.data.users || []);
      setTotalUsers(response.data.pagination?.total || 0);
      setTotalPages(response.data.pagination?.pages || 0);
    } catch (err) {
      console.error("Failed to fetch users:", err);
    } finally {
      setLoading(false);
    }
  };

  // Fetch reports with pagination and filter
  const fetchReports = async () => {
    setLoading(true);
    try {
      const params = {
        status: reportStatus,
        page: reportsPage,
        limit: itemsPerPage,
      };
      const response = await api.get("/admin/reports", { params });
      setReports(response.data.reports || []);
      setTotalReports(response.data.pagination?.total || 0);
      setTotalReportsPages(response.data.pagination?.pages || 0);
    } catch (err) {
      console.error("Failed to fetch reports:", err);
    } finally {
      setLoading(false);
    }
  };

  // Fetch job stats
  const fetchJobStats = async () => {
    try {
      const response = await api.get("/jobs/stats/overview");
      setJobStats(response.data.stats);
    } catch (err) {
      console.error("Failed to fetch job stats:", err);
    }
  };

  // Fetch application stats
  const fetchApplicationStats = async () => {
    try {
      const response = await api.get("/applications/stats/overview");
      setApplicationStats(response.data.stats);
    } catch (err) {
      console.error("Failed to fetch application stats:", err);
    }
  };

  // Fetch single report details
  const fetchReportDetails = async (reportId) => {
    try {
      const response = await api.get(`/admin/reports/${reportId}`);
      setSelectedReport(response.data);
      setReportModal(true);
    } catch (err) {
      console.error("Failed to fetch report details:", err);
      alert("Failed to load report details");
    }
  };

  // Update report with action
  const handleUpdateReport = async (action, moderatorNotes) => {
    if (!selectedReport) return;

    const payload = {
      status: "resolved",
      action: action,
      moderatorNotes: moderatorNotes,
    };

    console.log("Sending report update:", payload);
    console.log("Report ID:", selectedReport.report._id);

    try {
      const response = await api.put(
        `/admin/reports/${selectedReport.report._id}`,
        payload
      );
      console.log("Update successful:", response.data);

      setReportModal(false);
      setSelectedReport(null);
      fetchReports();
      alert("Report resolved successfully!");
    } catch (err) {
      console.error("Failed to update report:", err);
      console.error("Error response:", err.response?.data);
      alert(
        "Failed to update report: " +
          (err.response?.data?.error ||
            err.response?.data?.message ||
            err.message)
      );
    }
  };

  // Content Moderation Functions
  const fetchThreads = async () => {
    setLoading(true);
    try {
      const params = {
        page: threadsPage,
        limit: 20,
      };
      if (contentSearch) params.query = contentSearch;

      const response = await api.get("/threads/search", { params });
      setThreads(response.data.threads || response.data || []);
      setTotalThreads(
        response.data.pagination?.total || response.data.total || 0
      );
      setTotalThreadsPages(
        response.data.pagination?.pages ||
          Math.ceil((response.data.total || 0) / 20)
      );
    } catch (err) {
      console.error("Failed to fetch threads:", err);
      setThreads([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchMessages = async () => {
    setLoading(true);
    try {
      const params = {
        page: messagesPage,
        limit: 20,
      };

      const response = await api.get("/messages", { params });
      setMessages(response.data.messages || response.data || []);
      setTotalMessages(
        response.data.pagination?.total || response.data.total || 0
      );
      setTotalMessagesPages(
        response.data.pagination?.pages ||
          Math.ceil((response.data.total || 0) / 20)
      );
    } catch (err) {
      console.error("Failed to fetch messages:", err);
      setMessages([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteThread = async () => {
    if (!deleteReason.trim()) {
      alert("Please enter a reason for deletion");
      return;
    }

    try {
      await api.delete(`/admin/threads/${deleteModal.id}`, {
        data: { reason: deleteReason },
      });
      alert("Thread deleted successfully");
      setDeleteModal({ show: false, type: "", id: null, title: "" });
      setDeleteReason("");
      fetchThreads();
    } catch (err) {
      alert("Failed to delete thread");
    }
  };

  const handleLockThread = async (threadId) => {
    const reason = prompt("Enter reason for locking:");
    if (!reason) return;

    try {
      await api.put(`/admin/threads/${threadId}/lock`, { reason });
      alert("Thread locked successfully");
      fetchThreads();
    } catch (err) {
      alert("Failed to lock thread");
    }
  };

  const handlePinThread = async (threadId) => {
    try {
      await api.put(`/admin/threads/${threadId}/pin`);
      alert("Thread pin status updated");
      fetchThreads();
    } catch (err) {
      alert("Failed to update pin status");
    }
  };

  const handleDeleteMessage = async () => {
    if (!deleteReason.trim()) {
      alert("Please enter a reason for deletion");
      return;
    }

    try {
      await api.delete(`/admin/messages/${deleteModal.id}`, {
        data: { reason: deleteReason },
      });
      alert("Message deleted successfully");
      setDeleteModal({ show: false, type: "", id: null, title: "" });
      setDeleteReason("");
    } catch (err) {
      alert("Failed to delete message");
    }
  };

  // Handle user actions
  const handleWarnUser = async () => {
    if (!warnReason.trim()) {
      alert("Please enter a warning reason");
      return;
    }

    try {
      await api.put(`/admin/users/${warnModal.userId}/warn`, {
        reason: warnReason,
      });
      alert(`Warning issued to ${warnModal.username}`);
      setWarnModal({ show: false, userId: null, username: "" });
      setWarnReason("");
      fetchUsers();
    } catch (err) {
      alert("Failed to warn user");
    }
  };

  const handleBanUser = async (userId) => {
    try {
      await api.put(`/admin/users/${userId}/ban`, {
        reason: "Violation of platform rules",
      });
      alert("User banned successfully");
      fetchUsers();
    } catch (err) {
      alert("Failed to ban user");
    }
  };

  const handleSuspendUser = async (userId) => {
    try {
      await api.put(`/admin/users/${userId}/suspend`, {
        reason: "Under investigation",
        duration: 7,
      });
      alert("User suspended for 7 days");
      fetchUsers();
    } catch (err) {
      alert("Failed to suspend user");
    }
  };

  const handleUnbanUser = async (userId) => {
    try {
      await api.put(`/admin/users/${userId}/unban`);
      alert("User unbanned successfully");
      fetchUsers();
    } catch (err) {
      alert("Failed to unban user");
    }
  };

  // Effects
  useEffect(() => {
    const token = localStorage.getItem("authToken");
    if (!token) {
      setAuthError("Not authenticated. Redirecting...");
      setTimeout(() => (window.location.href = "/auth"), 2000);
      return;
    }

    if (activeView === "dashboard") {
      fetchStatistics();
      fetchJobStats();
      fetchApplicationStats();
    } else if (activeView === "users") {
      fetchUsers();
    } else if (activeView === "reports") {
      fetchReports();
    } else if (activeView === "moderation") {
      if (moderationView === "threads") {
        fetchThreads();
      } else {
        fetchMessages();
      }
    }
  }, [
    activeView,
    dateRange,
    currentPage,
    itemsPerPage,
    filterStatus,
    filterRole,
    sortBy,
    searchTerm,
    reportsPage,
    reportStatus,
    threadsPage,
    messagesPage,
    contentSearch,
    moderationView,
  ]);

  // Filtered users
  const filteredUsers = users.filter(
    (user) =>
      (user.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email?.toLowerCase().includes(searchTerm.toLowerCase())) &&
      (filterStatus === "all" || user.status === filterStatus)
  );

  // Chart data
  const userTrendData = [
    { name: "Jan", users: 20 },
    { name: "Feb", users: 35 },
    { name: "Mar", users: 45 },
    { name: "Apr", users: 60 },
    { name: "May", users: 85 },
    { name: "Jun", users: statistics?.users?.total || 125 },
  ];

  const moderationData =
    statistics?.moderationActivity?.map((item) => ({
      name: item._id.replace("_", " "),
      value: item.count,
    })) || [];

  const COLORS = ["#9333ea", "#10b981", "#f59e0b", "#ef4444", "#3b82f6"];

  // Dashboard View
  const DashboardView = () => (
    <div>
      <div className="mb-8">
        <h2 className="text-4xl font-bold text-gray-900 mb-2">
          Analytics Dashboard
        </h2>
        <p className="text-gray-600 text-lg">
          Monitor platform performance and user activity
        </p>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border-2 border-red-200 rounded-2xl p-6 mb-6">
          <div className="flex items-center gap-3">
            <AlertTriangle size={24} className="text-red-600" />
            <div>
              <p className="font-bold text-red-900">{error}</p>
              <p className="text-sm text-red-700">
                Please login as admin: admin@jobboard.com
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Date Filter */}
      <div className="bg-white rounded-2xl border-2 border-purple-100 p-6 mb-6">
        <div className="flex items-center gap-4">
          <Calendar size={20} className="text-purple-600" />
          <span className="font-bold">Date Range:</span>
          <input
            type="date"
            value={dateRange.start}
            onChange={(e) =>
              setDateRange({ ...dateRange, start: e.target.value })
            }
            className="px-4 py-2 border-2 border-gray-200 rounded-xl"
          />
          <span>to</span>
          <input
            type="date"
            value={dateRange.end}
            onChange={(e) =>
              setDateRange({ ...dateRange, end: e.target.value })
            }
            className="px-4 py-2 border-2 border-gray-200 rounded-xl"
          />
          <button
            onClick={() => setDateRange({ start: "", end: "" })}
            className="px-4 py-2 bg-purple-100 text-purple-700 rounded-xl font-semibold"
          >
            Clear
          </button>
        </div>
      </div>
      {/* User KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        {[
          {
            icon: Users,
            label: "Total Users",
            value: statistics?.users?.total || 0,
            color: "from-[#4F2B6A] to-[#E0B7FF]",
          },
          {
            icon: CheckCircle,
            label: "Active Users",
            value: statistics?.users?.active || 0,
            color: "from-[#4F2B6A] to-[#0774B8]",
          },
          {
            icon: Ban,
            label: "Banned Users",
            value: statistics?.users?.banned || 0,
            color: "from-[#0774B8] to-[#7CBDD8]",
          },
          {
            icon: TrendingUp,
            label: "New Today",
            value: statistics?.users?.newToday || 0,
            color: "from-[#E0B7FF] to-[#4F2B6A]",
          },
        ].map((stat, i) => (
          <div
            key={i}
            className="card-hover bg-white rounded-2xl p-6 border-2 border-purple-100"
          >
            <div
              className={`w-14 h-14 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center mb-4 shadow-lg`}
            >
              <stat.icon size={28} className="text-white" />
            </div>
            <p className="text-sm text-gray-600 mb-2 font-medium">
              {stat.label}
            </p>
            <p className="text-4xl font-bold gradient-text">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Content Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        {[
          {
            icon: MessageSquare,
            label: "Total Threads",
            value: statistics?.content?.threads || 0,
            color: "from-[#7CBDD8] to-[#0774B8]",
          },
          {
            icon: MessageCircle,
            label: "Total Messages",
            value: statistics?.content?.messages || 0,
            color: "from-[#4F2B6A] to-[#E0B7FF]",
          },
          {
            icon: Star,
            label: "Threads Today",
            value: statistics?.content?.threadsToday || 0,
            color: "from-[#E0B7FF] to-[#4F2B6A]",
          },
          {
            icon: MessageCircle,
            label: "Messages Today",
            value: statistics?.content?.messagesToday || 0,
            color: "from-[#0774B8] to-[#7CBDD8]",
          },
        ].map((stat, i) => (
          <div
            key={i}
            className="card-hover bg-white rounded-2xl p-6 border-2 border-purple-100"
          >
            <div
              className={`w-14 h-14 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center mb-4 shadow-lg`}
            >
              <stat.icon size={28} className="text-white" />
            </div>
            <p className="text-sm text-gray-600 mb-2 font-medium">
              {stat.label}
            </p>
            <p className="text-4xl font-bold gradient-text">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Reports Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {[
          {
            icon: Flag,
            label: "Total Reports",
            value: statistics?.reports?.total || 0,
            color: "from-[#4F2B6A] to-[#0774B8]",
          },
          {
            icon: AlertTriangle,
            label: "Pending Reports",
            value: statistics?.reports?.pending || 0,
            color: "from-[#E0B7FF] to-[#4F2B6A]",
          },
        ].map((stat, i) => (
          <div
            key={i}
            className="card-hover bg-white rounded-2xl p-6 border-2 border-purple-100"
          >
            <div
              className={`w-14 h-14 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center mb-4 shadow-lg`}
            >
              <stat.icon size={28} className="text-white" />
            </div>
            <p className="text-sm text-gray-600 mb-2 font-medium">
              {stat.label}
            </p>
            <p className="text-4xl font-bold gradient-text">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-white rounded-2xl border-2 border-purple-100 p-6">
          <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
            <BarChart3 size={22} className="text-purple-600" />
            User Growth Trend
          </h3>
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={userTrendData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Area
                type="monotone"
                dataKey="users"
                stroke="#9333ea"
                fill="#9333ea"
                fillOpacity={0.3}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-2xl border-2 border-purple-100 p-6">
          <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
            <Star size={22} className="text-green-600" />
            Moderation Activity
          </h3>
          <ResponsiveContainer width="100%" height={250}>
            <RechartsPieChart>
              <Pie
                data={moderationData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) =>
                  `${name}: ${(percent * 100).toFixed(0)}%`
                }
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {moderationData.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={COLORS[index % COLORS.length]}
                  />
                ))}
              </Pie>
              <Tooltip />
            </RechartsPieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Top Forums */}
      <div className="bg-white rounded-2xl border-2 border-purple-100 p-6">
        <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
          <Star size={22} className="text-yellow-600" />
          Top Forums
        </h3>
        <div className="space-y-3">
          {statistics?.topForums?.map((forum, index) => (
            <div
              key={index}
              className="flex items-center justify-between p-4 bg-purple-50 rounded-xl"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-purple-600 text-white flex items-center justify-center font-bold">
                  #{index + 1}
                </div>
                <div>
                  <p className="font-bold">{forum.name}</p>
                  <p className="text-sm text-gray-600">
                    {forum.threadCount} threads • {forum.postCount} posts
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Job & Application Statistics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Job Statistics */}
        <div className="bg-white rounded-2xl border-2 border-purple-100 p-6">
          <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
            <Briefcase size={22} className="text-blue-600" />
            Job Board Statistics
          </h3>
          {jobStats ? (
            <div className="space-y-3">
              <div className="flex justify-between items-center p-3 bg-blue-50 rounded-xl">
                <span className="font-medium">Total Jobs Posted</span>
                <span className="text-2xl font-bold text-blue-600">
                  {jobStats.total || 0}
                </span>
              </div>
              <div className="flex justify-between items-center p-3 bg-green-50 rounded-xl">
                <span className="font-medium">Active Jobs</span>
                <span className="text-2xl font-bold text-green-600">
                  {jobStats.active || 0}
                </span>
              </div>
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded-xl">
                <span className="font-medium">Closed Jobs</span>
                <span className="text-2xl font-bold text-gray-600">
                  {jobStats.closed || 0}
                </span>
              </div>
              <div className="flex justify-between items-center p-3 bg-purple-50 rounded-xl">
                <span className="font-medium">Total Applications</span>
                <span className="text-2xl font-bold text-purple-600">
                  {jobStats.applications || 0}
                </span>
              </div>
            </div>
          ) : (
            <p className="text-center text-gray-500 py-4">
              Loading job statistics...
            </p>
          )}
        </div>

        {/* Application Statistics */}
        <div className="bg-white rounded-2xl border-2 border-purple-100 p-6">
          <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
            <FileCheck size={22} className="text-green-600" />
            Application Statistics
          </h3>
          {applicationStats ? (
            <div className="space-y-3">
              <div className="flex justify-between items-center p-3 bg-indigo-50 rounded-xl">
                <span className="font-medium">Total Applications</span>
                <span className="text-2xl font-bold text-indigo-600">
                  {applicationStats.total || 0}
                </span>
              </div>
              <div className="flex justify-between items-center p-3 bg-yellow-50 rounded-xl">
                <span className="font-medium">Pending Review</span>
                <span className="text-2xl font-bold text-yellow-600">
                  {applicationStats.pending || 0}
                </span>
              </div>
              <div className="flex justify-between items-center p-3 bg-green-50 rounded-xl">
                <span className="font-medium">Accepted</span>
                <span className="text-2xl font-bold text-green-600">
                  {applicationStats.accepted || 0}
                </span>
              </div>
              <div className="flex justify-between items-center p-3 bg-red-50 rounded-xl">
                <span className="font-medium">Rejected</span>
                <span className="text-2xl font-bold text-red-600">
                  {applicationStats.rejected || 0}
                </span>
              </div>
            </div>
          ) : (
            <p className="text-center text-gray-500 py-4">
              Loading application statistics...
            </p>
          )}
        </div>
      </div>

      {/* Additional Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Content Growth Over Time Chart */}
        <div className="bg-white rounded-2xl border-2 border-purple-100 p-6">
          <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
            <TrendingUp size={22} className="text-blue-600" />
            Content Growth Trend
          </h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart
              data={[
                {
                  month: "Jan",
                  threads: statistics?.content?.threads
                    ? Math.floor(statistics.content.threads * 0.7)
                    : 240,
                  messages: statistics?.content?.messages
                    ? Math.floor(statistics.content.messages * 0.7)
                    : 850,
                },
                {
                  month: "Feb",
                  threads: statistics?.content?.threads
                    ? Math.floor(statistics.content.threads * 0.8)
                    : 275,
                  messages: statistics?.content?.messages
                    ? Math.floor(statistics.content.messages * 0.8)
                    : 950,
                },
                {
                  month: "Mar",
                  threads: statistics?.content?.threads
                    ? Math.floor(statistics.content.threads * 0.9)
                    : 310,
                  messages: statistics?.content?.messages
                    ? Math.floor(statistics.content.messages * 0.9)
                    : 1080,
                },
                {
                  month: "Apr",
                  threads: statistics?.content?.threads || 342,
                  messages: statistics?.content?.messages || 1205,
                },
              ]}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="threads"
                stroke="#8b5cf6"
                strokeWidth={2}
                name="Threads"
              />
              <Line
                type="monotone"
                dataKey="messages"
                stroke="#3b82f6"
                strokeWidth={2}
                name="Messages"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Job Postings Trend Chart */}
        <div className="bg-white rounded-2xl border-2 border-purple-100 p-6">
          <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
            <Briefcase size={22} className="text-green-600" />
            Job Postings Trend
          </h3>
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart
              data={[
                {
                  month: "Jan",
                  total: jobStats?.total
                    ? Math.floor(jobStats.total * 0.6)
                    : 120,
                  active: jobStats?.active
                    ? Math.floor(jobStats.active * 0.6)
                    : 80,
                },
                {
                  month: "Feb",
                  total: jobStats?.total
                    ? Math.floor(jobStats.total * 0.75)
                    : 150,
                  active: jobStats?.active
                    ? Math.floor(jobStats.active * 0.75)
                    : 100,
                },
                {
                  month: "Mar",
                  total: jobStats?.total
                    ? Math.floor(jobStats.total * 0.9)
                    : 180,
                  active: jobStats?.active
                    ? Math.floor(jobStats.active * 0.9)
                    : 120,
                },
                {
                  month: "Apr",
                  total: jobStats?.total || 200,
                  active: jobStats?.active || 135,
                },
              ]}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Area
                type="monotone"
                dataKey="total"
                stroke="#10b981"
                fill="#10b981"
                fillOpacity={0.3}
                name="Total Jobs"
              />
              <Area
                type="monotone"
                dataKey="active"
                stroke="#059669"
                fill="#059669"
                fillOpacity={0.6}
                name="Active Jobs"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Application Status Distribution Chart */}
      <div className="bg-white rounded-2xl border-2 border-purple-100 p-6 mb-8">
        <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
          <FileCheck size={22} className="text-indigo-600" />
          Application Status Distribution
        </h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart
            data={[
              { status: "Pending", count: applicationStats?.pending || 45 },
              { status: "Accepted", count: applicationStats?.accepted || 32 },
              { status: "Rejected", count: applicationStats?.rejected || 18 },
              {
                status: "In Review",
                count: Math.floor((applicationStats?.total || 95) * 0.05) || 5,
              },
            ]}
          >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="status" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="count" fill="#6366f1" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );

  // Users View
  const UsersView = () => (
    <div>
      <div className="mb-8">
        <h2 className="text-4xl font-bold text-gray-900 mb-2">
          User Management
        </h2>
        <p className="text-gray-600 text-lg">Manage all platform users</p>
      </div>

      {/* Search */}
      <div className="bg-white rounded-2xl border-2 border-purple-100 p-6 mb-6">
        <div className="grid md:grid-cols-3 gap-4">
          <div className="md:col-span-2">
            <div className="relative">
              <Search
                size={18}
                className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400"
              />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-11 pr-4 py-3 border-2 border-gray-200 rounded-xl"
                placeholder="Search users..."
              />
            </div>
          </div>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-4 py-3 border-2 border-gray-200 rounded-xl font-semibold"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="suspended">Suspended</option>
            <option value="banned">Banned</option>
          </select>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-2xl border-2 border-purple-100 overflow-hidden">
        <table className="w-full">
          <thead className="bg-purple-50">
            <tr>
              <th className="px-6 py-4 text-left text-xs font-bold uppercase">
                User
              </th>
              <th className="px-6 py-4 text-left text-xs font-bold uppercase">
                Email
              </th>
              <th className="px-6 py-4 text-left text-xs font-bold uppercase">
                Status
              </th>
              <th className="px-6 py-4 text-left text-xs font-bold uppercase">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {loading ? (
              <tr>
                <td colSpan="4" className="px-6 py-8 text-center">
                  Loading...
                </td>
              </tr>
            ) : filteredUsers.length === 0 ? (
              <tr>
                <td colSpan="4" className="px-6 py-8 text-center">
                  No users found
                </td>
              </tr>
            ) : (
              filteredUsers.map((user) => (
                <tr key={user._id} className="hover:bg-purple-50">
                  <td className="px-6 py-4 font-bold">{user.username}</td>
                  <td className="px-6 py-4">{user.email}</td>
                  <td className="px-6 py-4">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-bold ${
                        user.status === "active"
                          ? "bg-green-100 text-green-700"
                          : user.status === "suspended"
                          ? "bg-orange-100 text-orange-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {user.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex gap-2">
                      {user.status === "active" ? (
                        <>
                          <button
                            onClick={() => handleSuspendUser(user._id)}
                            className="p-2 rounded-xl hover:bg-orange-50 text-orange-600"
                          >
                            <Clock size={18} />
                          </button>
                          <button
                            onClick={() => handleBanUser(user._id)}
                            className="p-2 rounded-xl hover:bg-red-50 text-red-600"
                          >
                            <Ban size={18} />
                          </button>
                        </>
                      ) : (
                        <button
                          onClick={() => handleUnbanUser(user._id)}
                          className="p-2 rounded-xl hover:bg-green-50 text-green-600"
                        >
                          <CheckCircle size={18} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );

  // Reports View
  const ReportsView = () => (
    <div>
      <div className="mb-8">
        <h2 className="text-4xl font-bold text-gray-900 mb-2">
          Reports Management
        </h2>
        <p className="text-gray-600 text-lg">Review and manage user reports</p>
      </div>

      {/* Report Status Filter & Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <select
          value={reportStatus}
          onChange={(e) => {
            setReportStatus(e.target.value);
            setReportsPage(1);
          }}
          className="px-4 py-3 border-2 border-purple-200 rounded-xl font-semibold bg-white"
        >
          <option value="all">All Reports</option>
          <option value="pending">Pending</option>
          <option value="resolved">Resolved</option>
          <option value="rejected">Rejected</option>
        </select>

        <div className="col-span-3 flex items-center justify-between bg-purple-50 rounded-xl px-6 py-3">
          <span className="font-semibold">Total: {totalReports}</span>
          <span className="font-semibold">
            Page {reportsPage} of {totalReportsPages}
          </span>
        </div>
      </div>

      {/* Reports List */}
      <div className="bg-white rounded-2xl border-2 border-purple-100 overflow-hidden mb-6">
        {loading ? (
          <p className="text-center py-12">Loading reports...</p>
        ) : reports.length === 0 ? (
          <p className="text-center py-12 text-gray-500">
            No {reportStatus} reports found
          </p>
        ) : (
          <table className="w-full">
            <thead className="bg-purple-50">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-bold uppercase">
                  Report
                </th>
                <th className="px-6 py-4 text-left text-xs font-bold uppercase">
                  Reporter
                </th>
                <th className="px-6 py-4 text-left text-xs font-bold uppercase">
                  Type
                </th>
                <th className="px-6 py-4 text-left text-xs font-bold uppercase">
                  Status
                </th>
                <th className="px-6 py-4 text-left text-xs font-bold uppercase">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {reports.map((report) => (
                <tr key={report._id} className="hover:bg-purple-50">
                  <td className="px-6 py-4">
                    <p className="font-bold">{report.reason}</p>
                    <p className="text-xs text-gray-500">
                      {new Date(report.createdAt).toLocaleDateString()}
                    </p>
                  </td>
                  <td className="px-6 py-4">
                    {report.reporter?.username || "Unknown"}
                  </td>
                  <td className="px-6 py-4">
                    <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-bold">
                      {report.contentType}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-bold ${
                        report.status === "pending"
                          ? "bg-yellow-100 text-yellow-700"
                          : report.status === "resolved"
                          ? "bg-green-100 text-green-700"
                          : "bg-gray-100 text-gray-700"
                      }`}
                    >
                      {report.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <button
                      onClick={() => fetchReportDetails(report._id)}
                      className="px-4 py-2 bg-purple-600 text-white rounded-xl font-semibold hover:bg-purple-700 flex items-center gap-2"
                    >
                      <Eye size={16} />
                      Review
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination Controls */}
      {totalReportsPages > 1 && (
        <div className="flex justify-center items-center gap-4">
          <button
            onClick={() => setReportsPage(Math.max(1, reportsPage - 1))}
            disabled={reportsPage === 1}
            className="px-4 py-2 bg-purple-600 text-white rounded-xl font-semibold disabled:bg-gray-300"
          >
            Previous
          </button>
          <span className="font-semibold">
            Page {reportsPage} of {totalReportsPages}
          </span>
          <button
            onClick={() =>
              setReportsPage(Math.min(totalReportsPages, reportsPage + 1))
            }
            disabled={reportsPage === totalReportsPages}
            className="px-4 py-2 bg-purple-600 text-white rounded-xl font-semibold disabled:bg-gray-300"
          >
            Next
          </button>
        </div>
      )}

      {/* Use Standalone Report Modal */}
      <ReportModal
        isOpen={reportModal}
        report={selectedReport}
        onClose={() => {
          setReportModal(false);
          setSelectedReport(null);
        }}
        onResolve={handleUpdateReport}
      />
    </div>
  );

  // Content Moderation View
  const ContentModerationView = () => (
    <div>
      <div className="mb-8">
        <h2 className="text-4xl font-bold text-gray-900 mb-2">
          Content Moderation
        </h2>
        <p className="text-gray-600 text-lg">Manage threads and messages</p>
      </div>

      {/* View Tabs */}
      <div className="flex gap-4 mb-6">
        <button
          onClick={() => setModerationView("threads")}
          className={`px-6 py-3 rounded-xl font-semibold ${
            moderationView === "threads"
              ? "bg-purple-600 text-white"
              : "bg-white border-2 border-purple-200 text-gray-700"
          }`}
        >
          Threads
        </button>
        <button
          onClick={() => setModerationView("messages")}
          className={`px-6 py-3 rounded-xl font-semibold ${
            moderationView === "messages"
              ? "bg-purple-600 text-white"
              : "bg-white border-2 border-purple-200 text-gray-700"
          }`}
        >
          Messages
        </button>
      </div>

      {/* Search */}
      <div className="bg-white rounded-2xl border-2 border-purple-100 p-4 mb-6">
        <input
          type="text"
          value={contentSearch}
          onChange={(e) => setContentSearch(e.target.value)}
          className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl"
          placeholder={`Search ${moderationView}...`}
        />
      </div>

      {moderationView === "threads" ? (
        <>
          {/* Threads Table */}
          <div className="bg-white rounded-2xl border-2 border-purple-100 overflow-hidden mb-6">
            {loading ? (
              <p className="text-center py-12">Loading threads...</p>
            ) : threads.length === 0 ? (
              <p className="text-center py-12 text-gray-500">
                No threads found
              </p>
            ) : (
              <table className="w-full">
                <thead className="bg-purple-50">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-bold uppercase">
                      Thread
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-bold uppercase">
                      Author
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-bold uppercase">
                      Status
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-bold uppercase">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {threads.map((thread) => (
                    <tr key={thread._id} className="hover:bg-purple-50">
                      <td className="px-6 py-4">
                        <p className="font-bold">{thread.title}</p>
                        <p className="text-xs text-gray-500">
                          {new Date(thread.createdAt).toLocaleDateString()}
                        </p>
                      </td>
                      <td className="px-6 py-4">
                        {thread.author?.username ||
                          thread.author?.name ||
                          "Unknown"}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex gap-2">
                          {thread.isPinned && (
                            <span className="px-2 py-1 bg-yellow-100 text-yellow-700 rounded-full text-xs font-bold">
                              Pinned
                            </span>
                          )}
                          {thread.isLocked && (
                            <span className="px-2 py-1 bg-red-100 text-red-700 rounded-full text-xs font-bold">
                              Locked
                            </span>
                          )}
                          {!thread.isPinned && !thread.isLocked && (
                            <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs font-bold">
                              Active
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex gap-2">
                          <button
                            onClick={() => handlePinThread(thread._id)}
                            className={`p-2 rounded-xl ${
                              thread.isPinned
                                ? "bg-yellow-100 text-yellow-700"
                                : "hover:bg-yellow-50 text-yellow-600"
                            }`}
                            title={thread.isPinned ? "Unpin" : "Pin"}
                          >
                            <Star size={18} />
                          </button>
                          <button
                            onClick={() => handleLockThread(thread._id)}
                            className="p-2 rounded-xl hover:bg-orange-50 text-orange-600"
                            title={thread.isLocked ? "Unlock" : "Lock"}
                          >
                            <Ban size={18} />
                          </button>
                          <button
                            onClick={() =>
                              setDeleteModal({
                                show: true,
                                type: "thread",
                                id: thread._id,
                                title: thread.title,
                              })
                            }
                            className="p-2 rounded-xl hover:bg-red-50 text-red-600"
                            title="Delete"
                          >
                            <AlertTriangle size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* Threads Pagination */}
          {totalThreadsPages > 1 && (
            <div className="flex justify-center items-center gap-4">
              <button
                onClick={() => setThreadsPage(Math.max(1, threadsPage - 1))}
                disabled={threadsPage === 1}
                className="px-4 py-2 bg-purple-600 text-white rounded-xl font-semibold disabled:bg-gray-300"
              >
                Previous
              </button>
              <span className="font-semibold">
                Page {threadsPage} of {totalThreadsPages}
              </span>
              <button
                onClick={() =>
                  setThreadsPage(Math.min(totalThreadsPages, threadsPage + 1))
                }
                disabled={threadsPage === totalThreadsPages}
                className="px-4 py-2 bg-purple-600 text-white rounded-xl font-semibold disabled:bg-gray-300"
              >
                Next
              </button>
            </div>
          )}
        </>
      ) : (
        <>
          {/* Messages Table */}
          <div className="bg-white rounded-2xl border-2 border-purple-100 overflow-hidden mb-6">
            {loading ? (
              <p className="text-center py-12">Loading messages...</p>
            ) : messages.length === 0 ? (
              <p className="text-center py-12 text-gray-500">
                No messages found
              </p>
            ) : (
              <table className="w-full">
                <thead className="bg-purple-50">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-bold uppercase">
                      Message
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-bold uppercase">
                      Author
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-bold uppercase">
                      Thread
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-bold uppercase">
                      Date
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-bold uppercase">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {messages.map((message) => (
                    <tr key={message._id} className="hover:bg-purple-50">
                      <td className="px-6 py-4">
                        <p className="text-sm line-clamp-2">
                          {message.content}
                        </p>
                      </td>
                      <td className="px-6 py-4">
                        {message.author?.username ||
                          message.author?.name ||
                          "Unknown"}
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-sm font-medium">
                          {message.thread?.title || "N/A"}
                        </p>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-xs text-gray-500">
                          {new Date(message.createdAt).toLocaleDateString()}
                        </p>
                      </td>
                      <td className="px-6 py-4">
                        <button
                          onClick={() =>
                            setDeleteModal({
                              show: true,
                              type: "message",
                              id: message._id,
                              title: message.content.substring(0, 50) + "...",
                            })
                          }
                          className="p-2 rounded-xl hover:bg-red-50 text-red-600"
                          title="Delete"
                        >
                          <AlertTriangle size={18} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* Messages Pagination */}
          {totalMessagesPages > 1 && (
            <div className="flex justify-center items-center gap-4">
              <button
                onClick={() => setMessagesPage(Math.max(1, messagesPage - 1))}
                disabled={messagesPage === 1}
                className="px-4 py-2 bg-purple-600 text-white rounded-xl font-semibold disabled:bg-gray-300"
              >
                Previous
              </button>
              <span className="font-semibold">
                Page {messagesPage} of {totalMessagesPages}
              </span>
              <button
                onClick={() =>
                  setMessagesPage(
                    Math.min(totalMessagesPages, messagesPage + 1)
                  )
                }
                disabled={messagesPage === totalMessagesPages}
                className="px-4 py-2 bg-purple-600 text-white rounded-xl font-semibold disabled:bg-gray-300"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}

      {/* Delete Confirmation Modal */}
      {deleteModal.show && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6">
            <h3 className="text-2xl font-bold mb-4">Confirm Deletion</h3>
            <p className="mb-4">
              Are you sure you want to delete this {deleteModal.type}?
            </p>
            <p className="font-bold mb-4 text-purple-600">
              {deleteModal.title}
            </p>

            <label className="block font-bold mb-2">Reason for Deletion</label>
            <textarea
              value={deleteReason}
              onChange={(e) => setDeleteReason(e.target.value)}
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl mb-4"
              rows="3"
              placeholder="Enter reason for deletion..."
            />

            <div className="flex gap-4">
              <button
                onClick={
                  deleteModal.type === "thread"
                    ? handleDeleteThread
                    : handleDeleteMessage
                }
                className="flex-1 px-6 py-3 bg-red-600 text-white rounded-xl font-bold hover:bg-red-700"
              >
                Delete
              </button>
              <button
                onClick={() => {
                  setDeleteModal({
                    show: false,
                    type: "",
                    id: null,
                    title: "",
                  });
                  setDeleteReason("");
                }}
                className="px-6 py-3 bg-gray-200 text-gray-700 rounded-xl font-bold hover:bg-gray-300"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  return authError ? (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <p className="text-xl text-red-600 font-bold">{authError}</p>
      </div>
    </div>
  ) : (
    <div
      className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-violet-50"
      style={{ fontFamily: "'Space Grotesk', 'Inter', sans-serif" }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&display=swap');
        .gradient-text {
          background: linear-gradient(135deg, #7c3aed 0%, #a855f7 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }
        .card-hover { transition: all 0.3s ease; }
        .card-hover:hover { transform: translateY(-2px); box-shadow: 0 20px 40px rgba(124, 58, 237, 0.12); }
        .sidebar-item { transition: all 0.2s ease; }
        .sidebar-item:hover { background: rgba(124, 58, 237, 0.08); }
        .sidebar-item.active {
          background: linear-gradient(135deg, #7c3aed 0%, #a855f7 100%);
          box-shadow: 0 4px 12px rgba(124, 58, 237, 0.3);
        }
      `}</style>

      {/* Sidebar */}
      <div className="fixed left-0 top-0 h-screen w-64 bg-white shadow-lg flex flex-col overflow-y-auto">
        {/* Removed border-r */}
        <div className="p-6 border-b">
          {/* <div className="flex items-center gap-2 mb-2">
            <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-violet-600 rounded-xl flex items-center justify-center shadow-lg">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-2xl font-bold">
              Pitch<span className="gradient-text">Deck</span>
            </h1>
          </div> */}
          <Link to="/">
            <img
              src="https://res.cloudinary.com/daljxhxzf/image/upload/v1764182404/logo2_vdzczy.png"
              alt="PitchDeck Logo"
              className="h-10"
            />
          </Link>
          <p className="text-sm mt-3 text-gray-500 font-medium">
            Analytics Dashboard
          </p>
        </div>

        <nav className="p-4 space-y-2">
          <button
            onClick={() => (window.location.href = "/")}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl font-semibold text-sm text-gray-700 sidebar-item"
          >
            <Home size={20} />
            <span>Back to Home</span>
          </button>

          <button
            onClick={() => setActiveView("dashboard")}
            className={`sidebar-item w-full flex items-center gap-3 px-4 py-3 rounded-xl font-semibold text-sm ${
              activeView === "dashboard" ? "active text-white" : "text-gray-700"
            }`}
          >
            <LayoutDashboard size={20} />
            <span>Dashboard</span>
          </button>

          <button
            onClick={() => setActiveView("users")}
            className={`sidebar-item w-full flex items-center gap-3 px-4 py-3 rounded-xl font-semibold text-sm ${
              activeView === "users" ? "active text-white" : "text-gray-700"
            }`}
          >
            <Users size={20} />
            <span>User Management</span>
          </button>

          <button
            onClick={() => setActiveView("reports")}
            className={`sidebar-item w-full flex items-center gap-3 px-4 py-3 rounded-xl font-semibold text-sm ${
              activeView === "reports" ? "active text-white" : "text-gray-700"
            }`}
          >
            <AlertTriangle size={20} />
            <span>Reports</span>
          </button>

          <button
            onClick={() => setActiveView("moderation")}
            className={`sidebar-item w-full flex items-center gap-3 px-4 py-3 rounded-xl font-semibold text-sm ${
              activeView === "moderation"
                ? "active text-white"
                : "text-gray-700"
            }`}
          >
            <Shield size={20} />
            <span>Content Moderation</span>
          </button>
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-4 border-t bg-purple-50">
          <div className="flex items-center gap-3 px-4 py-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-violet-600 flex items-center justify-center text-white font-bold">
              A
            </div>
            <div>
              <p className="text-sm font-bold">Admin</p>
              <p className="text-xs text-gray-500">Administrator</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="ml-64 p-8">
        {activeView === "dashboard" && <DashboardView />}
        {activeView === "users" && <UsersView />}
        {activeView === "reports" && <ReportsView />}
        {activeView === "moderation" && <ContentModerationView />}
      </div>
    </div>
  );
}
