import React, { useState, useEffect, useCallback } from "react";
import {
  LayoutDashboard,
  Briefcase,
  Plus,
  Search,
  Edit2,
  Trash2,
  Eye,
  Calendar,
  MapPin,
  Building2,
  Clock,
  ChevronRight,
  X,
  Save,
  ArrowLeft,
  AlertCircle,
  CheckCircle,
  TrendingUp,
  FileText,
  List,
  Download,
  Mail,
  Clock as ClockIcon,
  CheckSquare,
  AlertTriangle,
  ThumbsUp,
  ThumbsDown,
  GripVertical,
  Sparkles,
  Loader,
  AlertOctagon,
  Kanban,
  Archive,
  Target,
  Home,
} from "lucide-react";
import { Link } from "react-router-dom";
// ==================== API SERVICE ====================
const API_BASE_URL = "http://localhost:5000/api";

const apiService = {
  getToken: () => localStorage.getItem("authToken"),
  getHeaders: () => ({
    "Content-Type": "application/json",
    Authorization: `Bearer ${apiService.getToken()}`,
  }),

  async getTrackedApplications(filters = {}) {
    try {
      const params = new URLSearchParams();
      if (filters.status) params.append("status", filters.status);
      if (filters.archived) params.append("archived", filters.archived);
      if (filters.sortBy) params.append("sortBy", filters.sortBy);
      if (filters.page) params.append("page", filters.page);
      if (filters.limit) params.append("limit", filters.limit);
      if (filters.view) params.append("view", filters.view);

      const response = await fetch(`${API_BASE_URL}/tracker?${params}`, {
        headers: apiService.getHeaders(),
      });

      // Handle expired token
      if (response.status === 401) {
        localStorage.removeItem("authToken");
        localStorage.removeItem("user");
        window.location.href = "/auth";
        return;
      }

      if (!response.ok) throw new Error(`Failed to fetch applications`);
      return await response.json();
    } catch (error) {
      throw error;
    }
  },

  async getTrackedApplication(id) {
    try {
      const response = await fetch(`${API_BASE_URL}/tracker/${id}`, {
        headers: apiService.getHeaders(),
      });

      if (response.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        window.location.href = "/auth";
        return;
      }

      if (!response.ok) throw new Error("Failed to fetch application");
      return await response.json();
    } catch (error) {
      throw error;
    }
  },

  async createTrackedApplication(data) {
    try {
      const response = await fetch(`${API_BASE_URL}/tracker`, {
        method: "POST",
        headers: apiService.getHeaders(),
        body: JSON.stringify(data),
      });

      if (response.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        window.location.href = "/auth";
        return;
      }

      if (!response.ok) throw new Error("Failed to create application");
      return await response.json();
    } catch (error) {
      throw error;
    }
  },

  async updateTrackedApplication(id, data) {
    try {
      const response = await fetch(`${API_BASE_URL}/tracker/${id}`, {
        method: "PUT",
        headers: apiService.getHeaders(),
        body: JSON.stringify(data),
      });

      if (response.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        window.location.href = "/auth";
        return;
      }

      if (!response.ok) throw new Error("Failed to update application");
      return await response.json();
    } catch (error) {
      throw error;
    }
  },

  async updateTrackedStatus(id, status, position = 0) {
    try {
      const response = await fetch(`${API_BASE_URL}/tracker/${id}/status`, {
        method: "PATCH",
        headers: apiService.getHeaders(),
        body: JSON.stringify({ status, position }),
      });

      if (response.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        window.location.href = "/auth";
        return;
      }

      if (!response.ok) throw new Error("Failed to update status");
      return await response.json();
    } catch (error) {
      throw error;
    }
  },

  async deleteTrackedApplication(id) {
    try {
      const response = await fetch(`${API_BASE_URL}/tracker/${id}`, {
        method: "DELETE",
        headers: apiService.getHeaders(),
      });

      if (response.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        window.location.href = "/auth";
        return;
      }

      if (!response.ok) throw new Error("Failed to delete application");
      return await response.json();
    } catch (error) {
      throw error;
    }
  },

  async getTrackingStatistics() {
    try {
      const response = await fetch(`${API_BASE_URL}/tracker/stats`, {
        headers: apiService.getHeaders(),
      });

      if (response.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        window.location.href = "/auth";
        return;
      }

      if (!response.ok) throw new Error("Failed to fetch statistics");
      return await response.json();
    } catch (error) {
      throw error;
    }
  },
};

// ==================== STATUS MAPPING ====================
const BACKEND_TO_FRONTEND = {
  to_apply: "to-apply",
  applied: "applied",
  interview_scheduled: "interview",
  offer_received: "offer",
  rejected: "rejected",
  withdrawn: "withdrawn",
};

const FRONTEND_TO_BACKEND = {
  "to-apply": "to_apply",
  applied: "applied",
  interview: "interview_scheduled",
  offer: "offer_received",
  rejected: "rejected",
  withdrawn: "withdrawn",
};

// ==================== MAIN COMPONENT ====================
export default function ApplicationTracker() {
  // State
  const [activeView, setActiveView] = useState("dashboard");
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterCompany, setFilterCompany] = useState("all");
  const [sortBy, setSortBy] = useState("-createdAt");
  const [dragItem, setDragItem] = useState(null);
  const [dragOverColumn, setDragOverColumn] = useState(null);

  // Data
  const [applications, setApplications] = useState([]);
  const [stats, setStats] = useState(null);
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Form
  const [formData, setFormData] = useState({
    company: { name: "", location: "" },
    job: { title: "", type: "Full-time", location: "", description: "" },
    status: "to-apply",
    dates: { deadline: "", applied: "" },
    notes: { general: "", nextSteps: "" },
    interviews: [],
    salary: "",
  });

  // Status Config
  const statusStages = {
    "to-apply": {
      label: "To Apply",
      color: "bg-gray-100 text-gray-700",
      icon: Clock,
    },
    applied: {
      label: "Applied",
      color: "bg-purple-100 text-purple-700",
      icon: CheckSquare,
    },
    interview: {
      label: "Interview",
      color: "bg-orange-100 text-orange-700",
      icon: Calendar,
    },
    offer: {
      label: "Offer",
      color: "bg-green-100 text-green-700",
      icon: ThumbsUp,
    },
    rejected: {
      label: "Rejected",
      color: "bg-red-100 text-red-700",
      icon: ThumbsDown,
    },
    withdrawn: {
      label: "Withdrawn",
      color: "bg-violet-100 text-violet-700",
      icon: Archive,
    },
  };

  // ==================== EFFECTS ====================
  useEffect(() => {
    fetchApplications();
    fetchStatistics();
  }, [filterStatus, sortBy]);

  useEffect(() => {
    const uniqueCompanies = [
      ...new Set(applications.map((app) => app.company?.name).filter(Boolean)),
    ];
    setCompanies(uniqueCompanies);
  }, [applications]);

  // ==================== API CALLS ====================
  const fetchApplications = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const filters = {
        status:
          filterStatus === "all" ? null : FRONTEND_TO_BACKEND[filterStatus],
        sortBy,
        view: "list",
      };
      const result = await apiService.getTrackedApplications(filters);
      if (result.success) {
        setApplications(result.data || []);
      }
    } catch (err) {
      setError(err.message || "Failed to load applications");
    } finally {
      setLoading(false);
    }
  }, [filterStatus, sortBy]);

  const fetchStatistics = useCallback(async () => {
    try {
      const result = await apiService.getTrackingStatistics();
      if (result.success) {
        setStats(result.data);
      }
    } catch (err) {
      console.error("Failed to fetch stats:", err);
    }
  }, []);

  // ==================== HANDLERS ====================
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    const keys = name.split(".");

    if (keys.length > 1) {
      setFormData((prev) => {
        const updated = { ...prev };
        let current = updated;
        for (let i = 0; i < keys.length - 1; i++) {
          if (!current[keys[i]]) current[keys[i]] = {};
          current = current[keys[i]];
        }
        current[keys[keys.length - 1]] = value;
        return updated;
      });
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const submitData = {
        company: formData.company,
        job: formData.job,
        status: FRONTEND_TO_BACKEND[formData.status],
        dates: formData.dates,
        notes: formData.notes,
        interviews: formData.interviews,
      };

      if (selectedApplication?._id) {
        await apiService.updateTrackedApplication(
          selectedApplication._id,
          submitData
        );
      } else {
        await apiService.createTrackedApplication(submitData);
      }

      await fetchApplications();
      resetForm();
      setActiveView("list-view");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (app) => {
    setSelectedApplication(app);
    const frontendStatus = BACKEND_TO_FRONTEND[app.status] || app.status;
    setFormData({
      company: app.company || { name: "", location: "" },
      job: app.job || { title: "", type: "Full-time", location: "" },
      status: frontendStatus,
      dates: app.dates || {},
      notes: app.notes || {},
      interviews: app.interviews || [],
      salary: app.job?.salary?.min
        ? `${app.job.salary.min} - ${app.job.salary.max}`
        : "",
    });
    setActiveView("add-application");
  };

  const handleDelete = async () => {
    setLoading(true);
    try {
      await apiService.deleteTrackedApplication(selectedApplication._id);
      await fetchApplications();
      setShowDeleteModal(false);
      setSelectedApplication(null);
      if (activeView === "view-application") {
        setActiveView("list-view");
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (appId, newStatus) => {
    try {
      const backendStatus = FRONTEND_TO_BACKEND[newStatus];
      await apiService.updateTrackedStatus(appId, backendStatus);
      await fetchApplications();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDragStart = (e, app) => {
    setDragItem(app);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e, status) => {
    e.preventDefault();
    setDragOverColumn(status);
  };

  const handleDrop = async (e, newStatus) => {
    e.preventDefault();
    if (dragItem) {
      const currentStatus = BACKEND_TO_FRONTEND[dragItem.status];
      if (currentStatus !== newStatus) {
        await handleStatusChange(dragItem._id, newStatus);
      }
    }
    setDragItem(null);
    setDragOverColumn(null);
  };

  const resetForm = () => {
    setFormData({
      company: { name: "", location: "" },
      job: { title: "", type: "Full-time", location: "" },
      status: "to-apply",
      dates: { deadline: "", applied: "" },
      notes: { general: "", nextSteps: "" },
      interviews: [],
      salary: "",
    });
    setSelectedApplication(null);
  };

  const filteredApplications = applications.filter((app) => {
    const companyMatch =
      filterCompany === "all" || app.company?.name === filterCompany;
    const searchMatch =
      !searchTerm ||
      app.job?.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.company?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.job?.location?.toLowerCase().includes(searchTerm.toLowerCase());
    return companyMatch && searchMatch;
  });

  const clearAllFilters = () => {
    setSearchTerm("");
    setFilterStatus("all");
    setFilterCompany("all");
    setSortBy("-createdAt");
  };

  const getUpcomingInterviews = () => {
    const now = new Date();
    const sevenDays = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

    return applications.filter((app) => {
      if (!app.interviews || app.interviews.length === 0) return false;
      return app.interviews.some((interview) => {
        const date = new Date(interview.date);
        return date >= now && date <= sevenDays;
      });
    });
  };

  const getUrgentDeadlines = () => {
    const now = new Date();
    const threeDays = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000);

    return applications.filter((app) => {
      if (!app.dates?.deadline) return false;
      const deadline = new Date(app.dates.deadline);
      return (
        deadline >= now && deadline <= threeDays && app.status === "to_apply"
      );
    });
  };

  const statCards = stats
    ? [
        {
          icon: Briefcase,
          label: "Total Applications",
          value: stats.overview?.total || 0,
          color: "from-purple-500 to-purple-600",
        },
        {
          icon: CheckCircle,
          label: "Applied",
          value: stats.statusBreakdown?.applied?.count || 0,
          color: "from-green-500 to-green-600",
        },
        {
          icon: Calendar,
          label: "Interviews",
          value: stats.statusBreakdown?.interview_scheduled?.count || 0,
          color: "from-orange-500 to-orange-600",
        },
        {
          icon: TrendingUp,
          label: "Success Rate",
          value: `${stats.overview?.offerRate || 0}%`,
          color: "from-violet-500 to-violet-600",
        },
      ]
    : [];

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
        .gradient-text { background: linear-gradient(135deg, #7c3aed 0%, #a855f7 50%, #c084fc 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; }
        .card-hover { transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); }
        .card-hover:hover { transform: translateY(-4px); box-shadow: 0 20px 40px rgba(124, 58, 237, 0.12); }
        .sidebar-item { transition: all 0.2s ease; }
        .sidebar-item:hover { background: rgba(124, 58, 237, 0.08); }
        .sidebar-item.active { background: linear-gradient(135deg, #7c3aed 0%, #a855f7 100%); box-shadow: 0 4px 12px rgba(124, 58, 237, 0.3); }
        .kanban-column { transition: all 0.3s ease; }
        .kanban-column.drag-over { background-color: #faf5ff; border-color: #7c3aed; }
        .application-card { transition: all 0.2s ease; }
        .application-card.dragging { opacity: 0.5; transform: rotate(5deg); }
      `}</style>

      {/* Error Alert */}
      {error && (
        <div className="fixed top-4 right-4 bg-red-500 text-white px-6 py-4 rounded-xl flex items-center gap-3 shadow-lg z-50 max-w-md">
          <AlertOctagon size={20} />
          <div>
            <p className="font-bold">{error}</p>
            <button
              onClick={() => setError(null)}
              className="text-sm underline"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* Sidebar */}
      <div className="fixed left-0 top-0 h-full w-64 bg-white border-r border-gray-200 z-40 shadow-lg overflow-y-auto">
        <div className="p-6 border-b border-gray-200">
          {/* <div className="flex items-center gap-2 mb-2">
            <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-violet-600 rounded-xl flex items-center justify-center shadow-lg">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-2xl font-bold">App<span className="gradient-text">Track</span></h1>
          </div> */}
          <Link to="/student">
            <img
              src="https://res.cloudinary.com/daljxhxzf/image/upload/v1764182404/logo2_vdzczy.png"
              alt="PitchDeck Logo"
              className="h-10"
            />
          </Link>
          <p className="text-sm mt-3 text-gray-500 font-medium">
            Application Tracker
          </p>
        </div>

        <nav className="p-4 space-y-2">
           <Link
            to="/student"
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl font-semibold text-sm text-gray-700 sidebar-item"
          >
            <Home size={20} />
            <span>Back to Dashbaord</span>
          </Link>
          {[
            { view: "dashboard", label: "Dashboard", icon: LayoutDashboard },
            { view: "kanban", label: "Kanban Board", icon: Kanban },
            { view: "list-view", label: "List View", icon: List },
            { view: "calendar", label: "Calendar", icon: Calendar },
          ].map(({ view, label, icon: Icon }) => (
            <button
              key={view}
              onClick={() => setActiveView(view)}
              className={`sidebar-item w-full cursor-pointer flex items-center gap-3 px-4 py-3 rounded-xl font-semibold text-sm ${
                activeView === view ? "active text-white" : "text-gray-700"
              }`}
            >
              <Icon size={20} />
              <span>{label}</span>
            </button>
          ))}
          <button
            onClick={() => {
              resetForm();
              setActiveView("add-application");
            }}
            className={`sidebar-item w-full flex items-center gap-3 px-4 py-3 rounded-xl font-semibold text-sm ${
              activeView === "add-application"
                ? "active text-white"
                : "text-gray-700"
            }`}
          >
            <Plus size={20} />
            <span>Add Application</span>
          </button>
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200 bg-gradient-to-br from-purple-50 to-violet-50">
          <div className="flex items-center gap-3 px-4 py-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-violet-600 flex items-center justify-center text-white font-bold shadow-lg">
              S
            </div>
            <div>
              <p className="text-sm font-bold text-gray-900">Student User</p>
              <p className="text-xs text-gray-500 font-medium">Job Seeker</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="ml-64 p-8">
        {/* DASHBOARD VIEW */}
        {activeView === "dashboard" && (
          <div>
            <div className="mb-8">
              <h2 className="text-4xl font-bold text-gray-900 mb-2">
                Application Dashboard
              </h2>
              <p className="text-gray-600 text-lg">
                Track and manage all your job applications
              </p>
            </div>

            {loading ? (
              <div className="flex items-center justify-center h-96">
                <Loader className="w-12 h-12 text-purple-600 animate-spin" />
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                  {statCards.map((stat, i) => (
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
                      <p className="text-4xl font-bold gradient-text">
                        {stat.value}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="grid md:grid-cols-2 gap-6 mb-8">
                  <div className="bg-white rounded-2xl border-2 border-purple-100 p-6 shadow-sm">
                    <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                      <Calendar size={22} className="text-orange-600" />
                      Upcoming Interviews
                    </h3>
                    <div className="space-y-3">
                      {getUpcomingInterviews().length > 0 ? (
                        getUpcomingInterviews()
                          .slice(0, 5)
                          .map((app) => (
                            <div
                              key={app._id}
                              className="flex items-center justify-between p-4 bg-orange-50 rounded-xl border border-orange-100"
                            >
                              <div>
                                <p className="font-bold text-gray-900">
                                  {app.company?.name}
                                </p>
                                <p className="text-sm text-gray-600 font-medium">
                                  {app.job?.title}
                                </p>
                              </div>
                              <div className="text-right">
                                {app.interviews?.[0]?.date && (
                                  <>
                                    <p className="text-sm font-bold text-gray-900">
                                      {new Date(
                                        app.interviews[0].date
                                      ).toLocaleDateString()}
                                    </p>
                                    <p className="text-xs text-gray-500 font-medium">
                                      {app.interviews[0].time || "TBD"}
                                    </p>
                                  </>
                                )}
                              </div>
                            </div>
                          ))
                      ) : (
                        <p className="text-gray-500 text-center py-4 font-medium">
                          No upcoming interviews
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="bg-white rounded-2xl border-2 border-purple-100 p-6 shadow-sm">
                    <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                      <AlertCircle size={22} className="text-red-600" />
                      Urgent Deadlines
                    </h3>
                    <div className="space-y-3">
                      {getUrgentDeadlines().length > 0 ? (
                        getUrgentDeadlines()
                          .slice(0, 5)
                          .map((app) => (
                            <div
                              key={app._id}
                              className="flex items-center justify-between p-4 bg-red-50 rounded-xl border border-red-100"
                            >
                              <div>
                                <p className="font-bold text-gray-900">
                                  {app.company?.name}
                                </p>
                                <p className="text-sm text-gray-600 font-medium">
                                  {app.job?.title}
                                </p>
                              </div>
                              <div className="text-right">
                                {app.dates?.deadline && (
                                  <>
                                    <p className="text-sm font-bold text-red-700">
                                      {new Date(
                                        app.dates.deadline
                                      ).toLocaleDateString()}
                                    </p>
                                    <p className="text-xs text-red-500 font-medium">
                                      {Math.ceil(
                                        (new Date(app.dates.deadline) -
                                          new Date()) /
                                          (1000 * 60 * 60 * 24)
                                      )}{" "}
                                      days
                                    </p>
                                  </>
                                )}
                              </div>
                            </div>
                          ))
                      ) : (
                        <p className="text-gray-500 text-center py-4 font-medium">
                          No urgent deadlines
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-2xl border-2 border-purple-100 overflow-hidden shadow-sm">
                  <div className="px-6 py-4 border-b-2 border-purple-100 flex items-center justify-between bg-gradient-to-r from-purple-50 to-violet-50">
                    <h3 className="text-xl font-bold text-gray-900">
                      Recent Applications
                    </h3>
                    <button
                      onClick={() => setActiveView("list-view")}
                      className="text-sm text-purple-600 font-bold hover:text-purple-700 flex items-center gap-1"
                    >
                      View All <ChevronRight size={16} />
                    </button>
                  </div>
                  <div className="divide-y divide-gray-100">
                    {applications.slice(0, 5).map((app) => (
                      <div
                        key={app._id}
                        className="px-6 py-4 hover:bg-purple-50 transition-colors"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <h4 className="font-bold text-gray-900">
                                {app.job?.title}
                              </h4>
                              <span
                                className={`px-3 py-1 rounded-full text-xs font-bold ${
                                  statusStages[BACKEND_TO_FRONTEND[app.status]]
                                    ?.color
                                }`}
                              >
                                {
                                  statusStages[BACKEND_TO_FRONTEND[app.status]]
                                    ?.label
                                }
                              </span>
                            </div>
                            <div className="flex items-center gap-4 text-sm text-gray-600 font-medium flex-wrap">
                              <span className="flex items-center gap-1">
                                <Building2 size={14} />
                                {app.company?.name}
                              </span>
                              <span className="flex items-center gap-1">
                                <MapPin size={14} />
                                {app.job?.location || app.company?.location}
                              </span>
                              <span className="flex items-center gap-1">
                                <Calendar size={14} />
                                {app.dates?.applied
                                  ? new Date(
                                      app.dates.applied
                                    ).toLocaleDateString()
                                  : "Not applied"}
                              </span>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => {
                                setSelectedApplication(app);
                                setActiveView("view-application");
                              }}
                              className="p-2 rounded-xl hover:bg-purple-50 text-purple-600 transition-colors"
                            >
                              <Eye size={18} />
                            </button>
                            <button
                              onClick={() => handleEdit(app)}
                              className="p-2 rounded-xl hover:bg-green-50 text-green-600 transition-colors"
                            >
                              <Edit2 size={18} />
                            </button>
                            <button
                              onClick={() => {
                                setSelectedApplication(app);
                                setShowDeleteModal(true);
                              }}
                              className="p-2 rounded-xl hover:bg-red-50 text-red-600 transition-colors"
                            >
                              <Trash2 size={18} />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {/* KANBAN VIEW */}
        {activeView === "kanban" && (
          <div>
            <div className="mb-8">
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                <div className="flex-1">
                  <h2 className="text-4xl font-bold text-gray-900 mb-2">
                    Kanban Board
                  </h2>
                  <p className="text-gray-600 text-lg">
                    Drag and drop applications between stages
                  </p>
                </div>
                <button
                  onClick={() => {
                    resetForm();
                    setActiveView("add-application");
                  }}
                  className="px-8 py-4 bg-gradient-to-r from-purple-600 to-violet-600 text-white rounded-xl font-bold hover:shadow-xl transition-all flex items-center gap-2 whitespace-nowrap w-fit shadow-lg"
                >
                  <Plus size={20} />
                  Add Application
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
              {Object.entries(statusStages).map(([status, stage]) => {
                const StatusIcon = stage.icon;
                const columnApps = applications.filter(
                  (app) => BACKEND_TO_FRONTEND[app.status] === status
                );

                return (
                  <div
                    key={status}
                    className={`kanban-column bg-purple-50 rounded-2xl p-4 border-2 border-dashed border-purple-100 min-h-[600px] ${
                      dragOverColumn === status ? "drag-over" : ""
                    }`}
                    onDragOver={(e) => handleDragOver(e, status)}
                    onDrop={(e) => handleDrop(e, status)}
                  >
                    <div className="flex items-center gap-2 mb-4">
                      <div
                        className={`w-10 h-10 rounded-xl ${
                          stage.color.split(" ")[0]
                        } flex items-center justify-center shadow-sm`}
                      >
                        <StatusIcon
                          size={18}
                          className={stage.color.split(" ")[1]}
                        />
                      </div>
                      <div>
                        <h3 className="font-bold text-gray-900">
                          {stage.label}
                        </h3>
                        <p className="text-xs text-gray-500 font-medium">
                          {columnApps.length} items
                        </p>
                      </div>
                    </div>

                    <div className="space-y-3">
                      {columnApps.map((app) => (
                        <div
                          key={app._id}
                          className={`application-card bg-white rounded-xl p-4 border-2 border-purple-100 shadow-sm cursor-move hover:shadow-md ${
                            dragItem?._id === app._id ? "dragging" : ""
                          }`}
                          draggable
                          onDragStart={(e) => handleDragStart(e, app)}
                          onDragEnd={() => setDragItem(null)}
                        >
                          <div className="flex items-start justify-between mb-2">
                            <h4 className="font-bold text-gray-900 text-sm flex-1">
                              {app.job?.title}
                            </h4>
                            <GripVertical
                              size={14}
                              className="text-gray-400 flex-shrink-0"
                            />
                          </div>
                          <p className="text-xs text-gray-600 mb-2 font-medium">
                            {app.company?.name}
                          </p>
                          {app.dates?.deadline && (
                            <div className="flex items-center gap-1 text-xs text-gray-500 mb-3 font-medium">
                              <ClockIcon size={12} />
                              {new Date(
                                app.dates.deadline
                              ).toLocaleDateString()}
                            </div>
                          )}
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => {
                                setSelectedApplication(app);
                                setActiveView("view-application");
                              }}
                              className="p-1.5 hover:bg-purple-50 rounded-lg text-purple-600 transition-colors"
                            >
                              <Eye size={14} />
                            </button>
                            <button
                              onClick={() => handleEdit(app)}
                              className="p-1.5 hover:bg-green-50 rounded-lg text-green-600 transition-colors"
                            >
                              <Edit2 size={14} />
                            </button>
                          </div>
                        </div>
                      ))}
                      {columnApps.length === 0 && (
                        <div className="text-center py-8 text-gray-400 font-medium">
                          <p className="text-sm">No applications</p>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* LIST VIEW */}
        {activeView === "list-view" && (
          <div>
            <div className="mb-8">
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                <div className="flex-1">
                  <h2 className="text-4xl font-bold text-gray-900 mb-2">
                    All Applications
                  </h2>
                  <p className="text-gray-600 text-lg">
                    View and manage all your job applications
                  </p>
                </div>
                <button
                  onClick={() => {
                    resetForm();
                    setActiveView("add-application");
                  }}
                  className="px-8 py-4 bg-gradient-to-r from-purple-600 to-violet-600 text-white rounded-xl font-bold hover:shadow-xl transition-all flex items-center gap-2 whitespace-nowrap w-fit shadow-lg"
                >
                  <Plus size={20} />
                  Add Application
                </button>
              </div>
            </div>

            {/* Filters */}
            <div className="bg-white rounded-2xl border-2 border-purple-100 p-6 mb-6 shadow-sm">
              <div className="grid md:grid-cols-4 gap-4">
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
                      className="w-full pl-11 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-sm font-medium"
                      placeholder="Search by company or position..."
                    />
                  </div>
                </div>
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm font-semibold"
                >
                  <option value="all">All Status</option>
                  {Object.entries(statusStages).map(([value, stage]) => (
                    <option key={value} value={value}>
                      {stage.label}
                    </option>
                  ))}
                </select>
                <select
                  value={filterCompany}
                  onChange={(e) => setFilterCompany(e.target.value)}
                  className="px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm font-semibold"
                >
                  <option value="all">All Companies</option>
                  {companies.map((company) => (
                    <option key={company} value={company}>
                      {company}
                    </option>
                  ))}
                </select>
              </div>
              <div className="mt-4 flex items-center justify-between">
                <p className="text-sm text-gray-600 font-medium">
                  Showing{" "}
                  <span className="font-bold text-gray-900">
                    {filteredApplications.length}
                  </span>{" "}
                  of <span className="font-bold">{applications.length}</span>
                </p>
                {(searchTerm ||
                  filterStatus !== "all" ||
                  filterCompany !== "all") && (
                  <button
                    onClick={clearAllFilters}
                    className="text-sm text-purple-600 font-bold hover:text-purple-700"
                  >
                    Clear All Filters
                  </button>
                )}
              </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-2xl border-2 border-purple-100 overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gradient-to-r from-purple-50 to-violet-50 border-b-2 border-purple-100">
                    <tr>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase">
                        Position & Company
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase">
                        Location
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase">
                        Status
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase">
                        Applied
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase">
                        Deadline
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {loading ? (
                      <tr>
                        <td colSpan="6" className="px-6 py-8 text-center">
                          <Loader className="w-8 h-8 text-purple-600 animate-spin mx-auto" />
                        </td>
                      </tr>
                    ) : filteredApplications.length === 0 ? (
                      <tr>
                        <td
                          colSpan="6"
                          className="px-6 py-8 text-center text-gray-500 font-medium"
                        >
                          No applications found
                        </td>
                      </tr>
                    ) : (
                      filteredApplications.map((app) => (
                        <tr
                          key={app._id}
                          className="hover:bg-purple-50 transition-colors"
                        >
                          <td className="px-6 py-4">
                            <div>
                              <p className="font-bold text-gray-900">
                                {app.job?.title}
                              </p>
                              <p className="text-sm text-gray-600 font-medium">
                                {app.company?.name}
                              </p>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-gray-700 font-medium">
                            {app.job?.location || app.company?.location}
                          </td>
                          <td className="px-6 py-4">
                            <span
                              className={`px-3 py-1 rounded-full text-xs font-bold ${
                                statusStages[BACKEND_TO_FRONTEND[app.status]]
                                  ?.color
                              }`}
                            >
                              {
                                statusStages[BACKEND_TO_FRONTEND[app.status]]
                                  ?.label
                              }
                            </span>
                          </td>
                          <td className="px-6 py-4 text-gray-700 font-medium">
                            {app.dates?.applied
                              ? new Date(app.dates.applied).toLocaleDateString()
                              : "-"}
                          </td>
                          <td className="px-6 py-4 text-gray-700 font-medium">
                            {app.dates?.deadline
                              ? new Date(
                                  app.dates.deadline
                                ).toLocaleDateString()
                              : "-"}
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => {
                                  setSelectedApplication(app);
                                  setActiveView("view-application");
                                }}
                                className="p-2 rounded-xl hover:bg-purple-50 text-purple-600 transition-colors"
                              >
                                <Eye size={18} />
                              </button>
                              <button
                                onClick={() => handleEdit(app)}
                                className="p-2 rounded-xl hover:bg-green-50 text-green-600 transition-colors"
                              >
                                <Edit2 size={18} />
                              </button>
                              <button
                                onClick={() => {
                                  setSelectedApplication(app);
                                  setShowDeleteModal(true);
                                }}
                                className="p-2 rounded-xl hover:bg-red-50 text-red-600 transition-colors"
                              >
                                <Trash2 size={18} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* CALENDAR VIEW */}
        {activeView === "calendar" && (
          <div>
            <div className="mb-8">
              <h2 className="text-4xl font-bold text-gray-900 mb-2">
                Calendar View
              </h2>
              <p className="text-gray-600 text-lg">
                Track deadlines and interviews on your calendar
              </p>
            </div>

            <div className="bg-white rounded-2xl border-2 border-purple-100 p-6 shadow-sm">
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <AlertCircle size={22} className="text-red-600" />
                    Upcoming Deadlines
                  </h3>
                  <div className="space-y-3">
                    {applications
                      .filter(
                        (app) =>
                          app.dates?.deadline &&
                          new Date(app.dates.deadline) >= new Date()
                      )
                      .sort(
                        (a, b) =>
                          new Date(a.dates.deadline) -
                          new Date(b.dates.deadline)
                      )
                      .slice(0, 5)
                      .map((app) => (
                        <div
                          key={app._id}
                          className="flex items-center justify-between p-4 bg-red-50 rounded-xl border border-red-100"
                        >
                          <div>
                            <p className="font-bold text-gray-900">
                              {app.company?.name}
                            </p>
                            <p className="text-sm text-gray-600 font-medium">
                              {app.job?.title}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-bold text-red-700">
                              {new Date(
                                app.dates.deadline
                              ).toLocaleDateString()}
                            </p>
                            <p className="text-xs text-red-500 font-medium">
                              {Math.ceil(
                                (new Date(app.dates.deadline) - new Date()) /
                                  (1000 * 60 * 60 * 24)
                              )}{" "}
                              days left
                            </p>
                          </div>
                        </div>
                      ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <Calendar size={22} className="text-orange-600" />
                    Interview Schedule
                  </h3>
                  <div className="space-y-3">
                    {applications
                      .filter((app) => app.interviews?.some((i) => i.date))
                      .flatMap((app) =>
                        app.interviews
                          .filter((i) => i.date)
                          .map((i) => ({ app, interview: i }))
                      )
                      .filter(
                        ({ interview }) =>
                          new Date(interview.date) >= new Date()
                      )
                      .sort(
                        (a, b) =>
                          new Date(a.interview.date) -
                          new Date(b.interview.date)
                      )
                      .slice(0, 5)
                      .map(({ app, interview }) => (
                        <div
                          key={`${app._id}-${interview._id}`}
                          className="flex items-center justify-between p-4 bg-orange-50 rounded-xl border border-orange-100"
                        >
                          <div>
                            <p className="font-bold text-gray-900">
                              {app.company?.name}
                            </p>
                            <p className="text-sm text-gray-600 font-medium">
                              {app.job?.title}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-bold text-orange-700">
                              {new Date(interview.date).toLocaleDateString()}
                            </p>
                            <p className="text-xs text-orange-500 font-medium">
                              {interview.time || "TBD"}
                            </p>
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ADD/EDIT APPLICATION FORM */}
        {activeView === "add-application" && (
          <div>
            <div className="mb-8">
              <button
                onClick={() => {
                  resetForm();
                  setActiveView("list-view");
                }}
                className="flex items-center gap-2 text-gray-600 hover:text-purple-600 mb-4 font-bold transition-colors"
              >
                <ArrowLeft size={20} />
                Back
              </button>
              <h2 className="text-4xl font-bold text-gray-900 mb-2">
                {selectedApplication
                  ? "Edit Application"
                  : "Add New Application"}
              </h2>
              <p className="text-gray-600 text-lg">
                Track your job application details
              </p>
            </div>

            <div className="bg-white rounded-2xl border-2 border-purple-100 p-8 shadow-sm">
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">
                      Company Name *
                    </label>
                    <input
                      type="text"
                      name="company.name"
                      value={formData.company.name}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 font-medium"
                      placeholder="e.g., Google"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">
                      Job Position *
                    </label>
                    <input
                      type="text"
                      name="job.title"
                      value={formData.job.title}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 font-medium"
                      placeholder="e.g., Software Engineering Intern"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">
                      Company Location
                    </label>
                    <input
                      type="text"
                      name="company.location"
                      value={formData.company.location}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 font-medium"
                      placeholder="e.g., Mountain View, CA"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">
                      Job Location
                    </label>
                    <input
                      type="text"
                      name="job.location"
                      value={formData.job.location}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 font-medium"
                      placeholder="e.g., Mountain View, CA"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">
                      Status *
                    </label>
                    <select
                      name="status"
                      value={formData.status}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 font-semibold"
                      required
                    >
                      {Object.entries(statusStages).map(([value, stage]) => (
                        <option key={value} value={value}>
                          {stage.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">
                      Job Type
                    </label>
                    <select
                      name="job.type"
                      value={formData.job.type}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 font-semibold"
                    >
                      <option>Full-time</option>
                      <option>Part-time</option>
                      <option>Internship</option>
                      <option>Contract</option>
                    </select>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">
                      Date Applied
                    </label>
                    <input
                      type="date"
                      name="dates.applied"
                      value={formData.dates.applied}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 font-medium"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">
                      Application Deadline
                    </label>
                    <input
                      type="date"
                      name="dates.deadline"
                      value={formData.dates.deadline}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 font-medium"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    Job Description
                  </label>
                  <textarea
                    name="job.description"
                    value={formData.job.description}
                    onChange={handleInputChange}
                    rows="3"
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 font-medium"
                    placeholder="Job details and requirements..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    Notes
                  </label>
                  <textarea
                    name="notes.general"
                    value={formData.notes.general}
                    onChange={handleInputChange}
                    rows="3"
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 font-medium"
                    placeholder="Add any notes about the application..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    Next Steps
                  </label>
                  <textarea
                    name="notes.nextSteps"
                    value={formData.notes.nextSteps}
                    onChange={handleInputChange}
                    rows="2"
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 font-medium"
                    placeholder="What's next in this application process?"
                  />
                </div>

                <div className="flex gap-4 pt-4">
                  <button
                    type="submit"
                    disabled={loading}
                    className="px-8 py-4 bg-gradient-to-r from-purple-600 to-violet-600 text-white rounded-xl font-bold hover:shadow-xl transition-all flex items-center gap-2 shadow-lg disabled:opacity-50"
                  >
                    <Save size={18} />
                    {loading
                      ? "Saving..."
                      : selectedApplication
                      ? "Update Application"
                      : "Save Application"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      resetForm();
                      setActiveView("list-view");
                    }}
                    className="px-8 py-4 border-2 border-gray-300 text-gray-700 rounded-xl font-bold hover:border-gray-400 hover:bg-gray-50 transition-all"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* VIEW APPLICATION DETAILS */}
        {activeView === "view-application" && selectedApplication && (
          <div>
            <div className="mb-8">
              <button
                onClick={() => {
                  setSelectedApplication(null);
                  setActiveView("list-view");
                }}
                className="flex items-center gap-2 text-gray-600 hover:text-purple-600 mb-4 font-bold transition-colors"
              >
                <ArrowLeft size={20} />
                Back
              </button>
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-4xl font-bold text-gray-900 mb-2">
                    {selectedApplication.job?.title}
                  </h2>
                  <p className="text-gray-600 text-lg font-medium">
                    {selectedApplication.company?.name} •{" "}
                    {selectedApplication.job?.location ||
                      selectedApplication.company?.location}
                  </p>
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={() => handleEdit(selectedApplication)}
                    className="px-8 py-3 bg-gradient-to-r from-purple-600 to-violet-600 text-white rounded-xl font-bold hover:shadow-xl transition-all flex items-center gap-2 shadow-lg"
                  >
                    <Edit2 size={18} />
                    Edit
                  </button>
                  <button
                    onClick={() => {
                      setShowDeleteModal(true);
                    }}
                    className="px-8 py-3 border-2 border-red-500 text-red-600 rounded-xl font-bold hover:bg-red-50 transition-all flex items-center gap-2"
                  >
                    <Trash2 size={18} />
                    Delete
                  </button>
                </div>
              </div>
            </div>

            <div className="grid gap-6">
              <div className="bg-white rounded-2xl border-2 border-purple-100 p-8 shadow-sm">
                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                  <div className="flex items-center gap-4 p-5 bg-gradient-to-br from-purple-50 to-violet-50 rounded-2xl border border-purple-100">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-violet-600 flex items-center justify-center shadow-lg">
                      <Building2 size={22} className="text-white" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 font-bold uppercase">
                        Company
                      </p>
                      <p className="text-sm font-bold text-gray-900">
                        {selectedApplication.company?.name}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 p-5 bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl border border-green-100">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center shadow-lg">
                      <MapPin size={22} className="text-white" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 font-bold uppercase">
                        Location
                      </p>
                      <p className="text-sm font-bold text-gray-900">
                        {selectedApplication.job?.location ||
                          selectedApplication.company?.location}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 p-5 bg-gradient-to-br from-violet-50 to-purple-50 rounded-2xl border border-violet-100">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-lg">
                      <Target size={22} className="text-white" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 font-bold uppercase">
                        Status
                      </p>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-bold ${
                          statusStages[
                            BACKEND_TO_FRONTEND[selectedApplication.status]
                          ]?.color
                        }`}
                      >
                        {
                          statusStages[
                            BACKEND_TO_FRONTEND[selectedApplication.status]
                          ]?.label
                        }
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 p-5 bg-gradient-to-br from-orange-50 to-amber-50 rounded-2xl border border-orange-100">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-500 to-amber-600 flex items-center justify-center shadow-lg">
                      <Calendar size={22} className="text-white" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 font-bold uppercase">
                        Deadline
                      </p>
                      <p className="text-sm font-bold text-gray-900">
                        {selectedApplication.dates?.deadline
                          ? new Date(
                              selectedApplication.dates.deadline
                            ).toLocaleDateString()
                          : "-"}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-6">
                  {selectedApplication.job?.description && (
                    <div>
                      <h3 className="text-xl font-bold text-gray-900 mb-3">
                        Job Description
                      </h3>
                      <p className="text-gray-700 font-medium whitespace-pre-wrap">
                        {selectedApplication.job.description}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-white rounded-2xl border-2 border-purple-100 p-6 shadow-sm">
                  <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <ClockIcon size={22} className="text-orange-600" />
                    Timeline
                  </h3>
                  <div className="space-y-4">
                    {selectedApplication.dates?.applied && (
                      <div className="flex items-center justify-between p-4 bg-purple-50 rounded-xl border border-purple-100">
                        <span className="text-sm font-bold text-gray-700">
                          Applied
                        </span>
                        <span className="text-sm text-gray-600 font-medium">
                          {new Date(
                            selectedApplication.dates.applied
                          ).toLocaleDateString()}
                        </span>
                      </div>
                    )}
                    {selectedApplication.interviews?.[0]?.date && (
                      <div className="flex items-center justify-between p-4 bg-orange-50 rounded-xl border border-orange-100">
                        <span className="text-sm font-bold text-gray-700">
                          Interview
                        </span>
                        <span className="text-sm text-gray-600 font-medium">
                          {new Date(
                            selectedApplication.interviews[0].date
                          ).toLocaleDateString()}
                        </span>
                      </div>
                    )}
                    {selectedApplication.dates?.deadline && (
                      <div className="flex items-center justify-between p-4 bg-red-50 rounded-xl border border-red-100">
                        <span className="text-sm font-bold text-gray-700">
                          Deadline
                        </span>
                        <span className="text-sm text-gray-600 font-medium">
                          {new Date(
                            selectedApplication.dates.deadline
                          ).toLocaleDateString()}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="bg-white rounded-2xl border-2 border-purple-100 p-6 shadow-sm">
                  <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <FileText size={22} className="text-gray-600" />
                    Notes
                  </h3>
                  <div className="space-y-4">
                    {selectedApplication.notes?.general && (
                      <div>
                        <p className="text-sm font-bold text-gray-700 mb-2">
                          Notes
                        </p>
                        <p className="text-sm text-gray-600 bg-purple-50 p-4 rounded-xl border border-purple-100 font-medium">
                          {selectedApplication.notes.general}
                        </p>
                      </div>
                    )}
                    {selectedApplication.notes?.nextSteps && (
                      <div>
                        <p className="text-sm font-bold text-gray-700 mb-2">
                          Next Steps
                        </p>
                        <p className="text-sm text-gray-600 bg-blue-50 p-4 rounded-xl border border-blue-100 font-medium">
                          {selectedApplication.notes.nextSteps}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* DELETE CONFIRMATION MODAL */}
      {showDeleteModal && selectedApplication && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-8 shadow-2xl border-2 border-purple-100">
            <div className="w-20 h-20 rounded-2xl bg-red-100 flex items-center justify-center mx-auto mb-6">
              <Trash2 size={36} className="text-red-600" />
            </div>

            <h3 className="text-2xl font-bold text-gray-900 text-center mb-3">
              Delete Application?
            </h3>
            <p className="text-gray-600 text-center mb-8 font-medium">
              Are you sure you want to delete the application for{" "}
              <span className="font-bold">
                {selectedApplication.job?.title}
              </span>{" "}
              at {selectedApplication.company?.name}? This cannot be undone.
            </p>

            <div className="flex gap-4">
              <button
                onClick={() => {
                  setShowDeleteModal(false);
                }}
                className="flex-1 px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-xl font-bold hover:border-gray-400 hover:bg-gray-50 transition-all"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={loading}
                className="flex-1 px-6 py-3 bg-red-600 text-white rounded-xl font-bold hover:bg-red-700 hover:shadow-xl transition-all shadow-lg disabled:opacity-50"
              >
                {loading ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
