import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  LayoutDashboard,
  Briefcase,
  Plus,
  Search,
  LogOut,
  Filter,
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
  Users,
  FileText,
  ArrowUpDown,
  Sparkles,
  Home,
  BarChart3,
  MessageSquare,
} from "lucide-react";
import { Link, useNavigate } from "react-router";

// Axios instance for API calls (with credentials for JWT cookie)
const createApiInstance = () => {
  const api = axios.create({
    baseURL: "http://localhost:5000/api",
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

export default function AdminDashboard() {
  const [activeView, setActiveView] = useState("dashboard");
  const [selectedJob, setSelectedJob] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [filterLocation, setFilterLocation] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [sortBy, setSortBy] = useState("none");
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState("");

  const [formData, setFormData] = useState({
    title: "",
    company: "",
    location: "",
    type: "Internship",
    deadline: "",
    status: "Open",
    description: "",
    requirements: "",
    salary: "",
  });

  // ── Mappers & Transformers ─────────────────────────────────────
  const mapJobToFrontend = (job) => ({
    id: job._id,
    title: job.title || "",
    company: job.company || "",
    location: job.location || "",
    type: job.jobType || "Full-time",
    deadline: job.applicationDeadline
      ? new Date(job.applicationDeadline).toISOString().split("T")[0]
      : "",
    status: job.isActive ? "Open" : "Closed",
    description: job.description || "",
    requirements: Array.isArray(job.requirements)
      ? job.requirements.join("\n")
      : "",
    salary: formatSalary(job.salary),
  });

  const formatSalary = (salary) => {
    if (!salary || (salary.min === 0 && salary.max === 0)) return "";
    const min = salary.min || 0;
    const max = salary.max || 0;
    const period = salary.period ? `/${salary.period}` : "/yearly";
    if (min && max && min !== max) {
      return `$${min.toLocaleString()} - $${max.toLocaleString()}${period}`;
    }
    return `$${min.toLocaleString()}${period}`;
  };

  const parseSalary = (str) => {
    if (!str || str.trim() === "") return { min: 0, max: 0 };
    let cleaned = str.replace(/[$,]/g, "").trim();
    let period = "yearly";
    if (cleaned.toLowerCase().includes("/month")) {
      period = "monthly";
      cleaned = cleaned.replace(/\/month/i, "");
    } else if (cleaned.toLowerCase().includes("/year")) {
      period = "yearly";
      cleaned = cleaned.replace(/\/year/i, "");
    } else if (cleaned.toLowerCase().includes("/hour")) {
      period = "hourly";
      cleaned = cleaned.replace(/\/hour/i, "");
    }
    const parts = cleaned.split("-").map((p) => parseFloat(p.trim()) || 0);
    if (parts.length === 2)
      return { min: parts[0], max: parts[1], period, currency: "USD" };
    return { min: parts[0], max: parts[0], period, currency: "USD" };
  };

  const transformToBackend = (fd) => {
    const reqs = fd.requirements
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);
    const companySlug = fd.company.toLowerCase().replace(/[^a-z0-9]/g, "");
    return {
      title: fd.title,
      company: fd.company,
      location: fd.location,
      jobType: fd.type,
      applicationDeadline: fd.deadline,
      description: fd.description,
      requirements: reqs.length > 0 ? reqs : ["Not specified"],
      responsibilities:
        reqs.length > 0 ? reqs : ["Standard responsibilities for the role"],
      category: "Technology", // default (all example jobs are tech-related)
      contactEmail: `${companySlug}@pitchdeck.com`,
      salary: parseSalary(fd.salary),
      isActive: fd.status === "Open",
    };
  };

  // ── Fetch all jobs (admin endpoint – get everything) ───────────
  const fetchJobs = async () => {
    setLoading(true);
    setAuthError("");
    try {
      const response = await api.get("/jobs/admin/all?limit=10000");
      const mapped = response.data.data.map(mapJobToFrontend);
      setJobs(mapped);
    } catch (err) {
      console.error("Failed to load jobs:", err.response?.data || err);

      if (err.response?.status === 401 || err.response?.status === 403) {
        setAuthError("Authentication failed. Please log in again.");
        localStorage.removeItem("authToken");
        localStorage.removeItem("user");
        setTimeout(() => {
          window.location.href = "/auth";
        }, 2000);
      } else {
        alert("Could not load jobs – make sure you are logged in as admin");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem("authToken");
    const user = localStorage.getItem("user");

    if (!token || !user) {
      setAuthError("Not authenticated. Redirecting to login...");
      setTimeout(() => {
        window.location.href = "/auth";
      }, 2000);
      return;
    }
    const userData = JSON.parse(user);
    if (userData.role !== "admin") {
      setAuthError("Access denied. Admin role required.");
      setTimeout(() => {
        window.location.href = "/student";
      }, 2000);
      return;
    }
    fetchJobs();
  }, []);

  // ── Stats (client-side – same logic as original) ───────────────
  const stats = [
    {
      icon: Briefcase,
      label: "Total Jobs",
      value: jobs.length,
      color: "from-purple-500 to-purple-600",
    },
    {
      icon: CheckCircle,
      label: "Open Positions",
      value: jobs.filter((j) => j.status === "Open").length,
      color: "from-[#00568C] to-[#0774B8]",
    },
    {
      icon: Clock,
      label: "Closing Soon",
      value: jobs.filter(
        (j) => isDeadlineClose(j.deadline) && j.status === "Open"
      ).length,
      color: "from-[#BF93E0] to-[#E0B7FF]",
    },
    {
      icon: TrendingUp,
      label: "This Month",
      value: jobs.filter((j) => {
        if (!j.deadline) return false;
        const jobDate = new Date(j.deadline);
        const now = new Date();
        return (
          jobDate.getMonth() === now.getMonth() &&
          jobDate.getFullYear() === now.getFullYear()
        );
      }).length,
      color: "from-[#B2D2E0] to-[#7CBDD8]",
    },
  ];

  // ── Filtering & Sorting (unchanged client-side logic) ─────────
  const filteredJobs = jobs
    .filter((job) => {
      const matchesSearch =
        job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        job.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
        job.location.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesType = filterType === "all" || job.type === filterType;
      const matchesLocation =
        filterLocation === "all" ||
        job.location.toLowerCase().includes(filterLocation.toLowerCase());
      const matchesStatus =
        filterStatus === "all" || job.status === filterStatus;
      return matchesSearch && matchesType && matchesLocation && matchesStatus;
    })
    .sort((a, b) => {
      if (sortBy === "deadline-asc")
        return new Date(a.deadline) - new Date(b.deadline);
      if (sortBy === "deadline-desc")
        return new Date(b.deadline) - new Date(a.deadline);
      if (sortBy === "company") return a.company.localeCompare(b.company);
      if (sortBy === "title") return a.title.localeCompare(b.title);
      return 0;
    });

  // ── Form handlers ─────────────────────────────────────────────
  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const backendData = transformToBackend(formData);

    try {
      let response;
      if (selectedJob) {
        response = await api.put(`/jobs/${selectedJob.id}`, backendData);
      } else {
        response = await api.post("/jobs", backendData);
      }
      const savedJob = response.data.data;
      const frontendJob = mapJobToFrontend(savedJob);

      if (selectedJob) {
        setJobs((prev) =>
          prev.map((j) => (j.id === selectedJob.id ? frontendJob : j))
        );
      } else {
        setJobs((prev) => [...prev, frontendJob]);
      }

      resetForm();
      setActiveView("all-jobs");
    } catch (err) {
      console.error("Save error:", err);

      if (err.response?.status === 401 || err.response?.status === 403) {
        alert("Session expired. Please log in again.");
        localStorage.removeItem("authToken");
        window.location.href = "/auth";
      } else {
        alert(
          "Failed to save job: " + (err.response?.data?.message || err.message)
        );
      }
    }
  };

  const handleEdit = (job) => {
    setSelectedJob(job);
    setFormData(job);
    setActiveView("edit-job");
  };

  const handleDelete = (job) => {
    setSelectedJob(job);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    try {
      await api.delete(`/jobs/${selectedJob.id}`);
      setJobs((prev) => prev.filter((j) => j.id !== selectedJob.id));
      setShowDeleteModal(false);
      setSelectedJob(null);
      if (activeView === "view-job") setActiveView("all-jobs");
    } catch (err) {
      console.error("Delete error:", err);
      if (err.response?.status === 401 || err.response?.status === 403) {
        alert("Session expired. Please log in again.");
        localStorage.removeItem("authToken");
        window.location.href = "/auth";
      } else {
        alert(
          "Failed to delete job: " +
            (err.response?.data?.message || err.message)
        );
      }
    }
  };

  const resetForm = () => {
    setFormData({
      title: "",
      company: "",
      location: "",
      type: "Internship",
      deadline: "",
      status: "Open",
      description: "",
      requirements: "",
      salary: "",
    });
    setSelectedJob(null);
  };

  function isDeadlineClose(deadline) {
    if (!deadline) return false;
    const days = Math.ceil(
      (new Date(deadline) - new Date()) / (1000 * 60 * 60 * 24)
    );
    return days <= 7 && days >= 0;
  }

  const clearAllFilters = () => {
    setSearchTerm("");
    setFilterType("all");
    setFilterLocation("all");
    setFilterStatus("all");
    setSortBy("none");
  };

  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await api.post("/auth/logout");
    } catch (err) {
      console.error("Logout error:", err);
    } finally {
      localStorage.removeItem("authToken");
      localStorage.removeItem("user");
      navigate("/auth");
    }
  };

  return (
    <>
      {authError ? (
        <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-violet-50 flex items-center justify-center">
          <div className="bg-white rounded-2xl p-8 border-2 border-red-200 max-w-md text-center shadow-lg">
            <AlertCircle size={48} className="text-red-600 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Authentication Error
            </h2>
            <p className="text-gray-600 mb-4">{authError}</p>
            <button
              onClick={() => (window.location.href = "/auth")}
              className="px-6 py-2 bg-gradient-to-r from-purple-600 to-violet-600 text-white rounded-xl font-bold"
            >
              Go to Login
            </button>
          </div>
        </div>
      ) : (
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
            
            .card-hover {
              transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
            }
            
            .card-hover:hover {
              transform: translateY(-4px);
              box-shadow: 0 20px 40px rgba(124, 58, 237, 0.12);
            }
            
            .sidebar-item {
              transition: all 0.2s ease;
            }
            
            .sidebar-item:hover {
              background: rgba(124, 58, 237, 0.08);
            }
            
            .sidebar-item.active {
              background: linear-gradient(135deg, #7c3aed 0%, #a855f7 100%);
              box-shadow: 0 4px 12px rgba(124, 58, 237, 0.3);
            }
          `}</style>

          {/* Sidebar */}
          <div className="fixed left-0 top-0 h-full w-64 bg-white border-r border-gray-200 z-40 shadow-lg">
            <div className="p-6 border-b border-gray-200">
              {/* <div className="flex items-center gap-2 mb-2">
                <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-violet-600 rounded-xl flex items-center justify-center shadow-lg">
                  <Sparkles className="w-5 h-5 text-white" />
                </div>
                <h1 className="text-2xl font-bold">
                  Pitch<span className="gradient-text">Deck</span>
                </h1>
              </div> */}
              <Link to="/admin">
                <img
                  src="https://res.cloudinary.com/daljxhxzf/image/upload/v1764182404/logo2_vdzczy.png"
                  alt="PitchDeck Logo"
                  className="h-10"
                />
              </Link>
              <p className="text-sm mt-3 text-gray-500 font-medium">
                Admin Dashboard
              </p>
            </div>

            <nav className="p-4 space-y-2">
              {/* <button
                onClick={() => window.location.href = '/'}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl font-semibold text-sm text-gray-700 sidebar-item hover:bg-purple-100"
              >
                <Home size={20} />
                <span>Back to Home</span>
              </button> */}
              <button
                onClick={() => setActiveView("dashboard")}
                className={`sidebar-item w-full flex items-center gap-3 px-4 py-3 rounded-xl font-semibold text-sm ${
                  activeView === "dashboard"
                    ? "active text-white"
                    : "text-gray-700"
                }`}
              >
                <LayoutDashboard size={20} />
                <span>Overview</span>
              </button>

              <button
                onClick={() => setActiveView("all-jobs")}
                className={`sidebar-item w-full flex items-center gap-3 px-4 py-3 rounded-xl font-semibold text-sm ${
                  activeView === "all-jobs"
                    ? "active text-white"
                    : "text-gray-700"
                }`}
              >
                <Briefcase size={20} />
                <span>All Job Listings</span>
              </button>

              <button
                onClick={() => {
                  resetForm();
                  setActiveView("add-job");
                }}
                className={`sidebar-item w-full flex items-center gap-3 px-4 py-3 rounded-xl font-semibold text-sm ${
                  activeView === "add-job"
                    ? "active text-white"
                    : "text-gray-700"
                }`}
              >
                <Plus size={20} />
                <span>Add New Job</span>
              </button>

              <button
                onClick={() => setActiveView("search-filter")}
                className={`sidebar-item w-full flex items-center gap-3 px-4 py-3 rounded-xl font-semibold text-sm ${
                  activeView === "search-filter"
                    ? "active text-white"
                    : "text-gray-700"
                }`}
              >
                <Search size={20} />
                <span>Search & Filter</span>
              </button>

              <button
                onClick={() => setActiveView("deadline-tracking")}
                className={`sidebar-item w-full flex items-center gap-3 px-4 py-3 rounded-xl font-semibold text-sm ${
                  activeView === "deadline-tracking"
                    ? "active text-white"
                    : "text-gray-700"
                }`}
              >
                <Clock size={20} />
                <span>Deadline Tracking</span>
              </button>
              <Link
                to="/analytics"
                className="sidebar-item w-full flex items-center gap-3 px-4 py-3 rounded-xl font-semibold text-sm"
              >
                <BarChart3 size={18} />
                Analytics
              </Link>
              <Link
                to="/chat-forum"
                className="sidebar-item w-full flex items-center gap-3 px-4 py-3 rounded-xl font-semibold text-sm"
              >
                <MessageSquare size={18} />
                Chat Forum
              </Link>
              <button
                onClick={handleLogout}
                className="sidebar-item w-full flex items-center gap-3 px-4 py-3 rounded-xl font-semibold text-sm text-red-600 hover:bg-red-50"
              >
                <LogOut size={20} />
                <span>Logout</span>
              </button>
            </nav>

            <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200 bg-gradient-to-br from-purple-50 to-violet-50">
              <div className="flex items-center gap-3 px-4 py-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-violet-600 flex items-center justify-center text-white font-bold shadow-lg">
                  M
                </div>
                <div>
                  <p className="text-sm font-bold text-gray-900">
                    Muzamil Kahloon
                  </p>
                  <p className="text-xs text-gray-500 font-medium">
                    Administrator
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="ml-64 p-8">
            {loading && jobs.length === 0 && (
              <div className="flex items-center justify-center h-64">
                <div className="text-xl text-gray-600">Loading jobs...</div>
              </div>
            )}

            {/* Dashboard Overview */}
            {activeView === "dashboard" && (
              <div>
                <div className="mb-8">
                  <h2 className="text-4xl font-bold text-gray-900 mb-2">
                    Dashboard Overview
                  </h2>
                  <p className="text-gray-600 text-lg">
                    Manage all job postings, view active listings, and update
                    career opportunities for students.
                  </p>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                  {stats.map((stat, i) => (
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

                {/* Recent Jobs */}
                <div className="bg-white rounded-2xl border-2 border-purple-100 overflow-hidden shadow-sm">
                  <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between bg-gradient-to-r from-purple-50 to-violet-50">
                    <h3 className="text-xl font-bold text-gray-900">
                      Recent Job Postings
                    </h3>
                    <button
                      onClick={() => setActiveView("all-jobs")}
                      className="text-sm text-purple-600 font-bold hover:text-purple-700 flex items-center gap-1"
                    >
                      View All <ChevronRight size={16} />
                    </button>
                  </div>
                  <div className="divide-y divide-gray-100">
                    {jobs.slice(0, 5).map((job) => (
                      <div
                        key={job.id}
                        className="px-6 py-4 hover:bg-purple-50 transition-colors"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <h4 className="font-bold text-gray-900">
                                {job.title}
                              </h4>
                              <span
                                className={`px-3 py-1 rounded-full text-xs font-bold ${
                                  job.status === "Open"
                                    ? "bg-green-100 text-green-700"
                                    : "bg-gray-100 text-gray-700"
                                }`}
                              >
                                {job.status}
                              </span>
                              {isDeadlineClose(job.deadline) &&
                                job.status === "Open" && (
                                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-orange-100 text-orange-700 flex items-center gap-1">
                                    <AlertCircle size={12} />
                                    Closing Soon
                                  </span>
                                )}
                            </div>
                            <div className="flex items-center gap-4 text-sm text-gray-600 font-medium">
                              <span className="flex items-center gap-1">
                                <Building2 size={14} />
                                {job.company}
                              </span>
                              <span className="flex items-center gap-1">
                                <MapPin size={14} />
                                {job.location}
                              </span>
                              <span className="flex items-center gap-1">
                                <Calendar size={14} />
                                {job.deadline
                                  ? new Date(job.deadline).toLocaleDateString()
                                  : "N/A"}
                              </span>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => {
                                setSelectedJob(job);
                                setActiveView("view-job");
                              }}
                              className="p-2 rounded-xl hover:bg-purple-50 text-purple-600 transition-colors"
                              title="View Details"
                            >
                              <Eye size={18} />
                            </button>
                            <button
                              onClick={() => handleEdit(job)}
                              className="p-2 rounded-xl hover:bg-green-50 text-green-600 transition-colors"
                              title="Edit"
                            >
                              <Edit2 size={18} />
                            </button>
                            <button
                              onClick={() => handleDelete(job)}
                              className="p-2 rounded-xl hover:bg-red-50 text-red-600 transition-colors"
                              title="Delete"
                            >
                              <Trash2 size={18} />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* All Job Listings */}
            {activeView === "all-jobs" && (
              <div>
                <div className="mb-8">
                  <h2 className="text-4xl font-bold text-gray-900 mb-2">
                    All Job Listings
                  </h2>
                  <p className="text-gray-600 text-lg">
                    View and manage all job postings in one place
                  </p>
                </div>

                {/* Search and Filter Bar */}
                <div className="bg-white rounded-2xl border-2 border-purple-100 p-6 mb-6 shadow-sm">
                  <div className="grid md:grid-cols-5 gap-4">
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
                          placeholder="Search by title, company, or location..."
                        />
                      </div>
                    </div>
                    <select
                      value={filterType}
                      onChange={(e) => setFilterType(e.target.value)}
                      className="px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm font-semibold"
                    >
                      <option value="all">All Types</option>
                      <option value="Internship">Internship</option>
                      <option value="Full-time">Full-time</option>
                      <option value="Part-time">Part-time</option>
                      <option value="Remote">Remote</option>
                    </select>
                    <select
                      value={filterStatus}
                      onChange={(e) => setFilterStatus(e.target.value)}
                      className="px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm font-semibold"
                    >
                      <option value="all">All Status</option>
                      <option value="Open">Open</option>
                      <option value="Closed">Closed</option>
                    </select>
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                      className="px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm font-semibold"
                    >
                      <option value="none">Sort By</option>
                      <option value="deadline-asc">Deadline (Earliest)</option>
                      <option value="deadline-desc">Deadline (Latest)</option>
                      <option value="company">Company (A-Z)</option>
                      <option value="title">Title (A-Z)</option>
                    </select>
                  </div>
                  <div className="mt-4 flex items-center justify-between">
                    <p className="text-sm text-gray-600 font-medium">
                      Showing{" "}
                      <span className="font-bold text-gray-900">
                        {filteredJobs.length}
                      </span>{" "}
                      of <span className="font-bold">{jobs.length}</span> jobs
                    </p>
                    {(searchTerm ||
                      filterType !== "all" ||
                      filterStatus !== "all" ||
                      sortBy !== "none") && (
                      <button
                        onClick={clearAllFilters}
                        className="text-sm text-purple-600 font-bold hover:text-purple-700"
                      >
                        Clear All Filters
                      </button>
                    )}
                  </div>
                </div>

                <div className="bg-white rounded-2xl border-2 border-purple-100 overflow-hidden shadow-sm">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-gradient-to-r from-purple-50 to-violet-50 border-b-2 border-purple-100">
                        <tr>
                          <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                            Job Title
                          </th>
                          <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                            Company
                          </th>
                          <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                            Location
                          </th>
                          <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                            Job Type
                          </th>
                          <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                            Deadline
                          </th>
                          <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                            Status
                          </th>
                          <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {filteredJobs.map((job) => (
                          <tr
                            key={job.id}
                            className="hover:bg-purple-50 transition-colors"
                          >
                            <td className="px-6 py-4">
                              <div className="font-bold text-gray-900">
                                {job.title}
                              </div>
                            </td>
                            <td className="px-6 py-4 text-gray-700 font-medium">
                              {job.company}
                            </td>
                            <td className="px-6 py-4 text-gray-700 font-medium">
                              {job.location}
                            </td>
                            <td className="px-6 py-4">
                              <span className="px-3 py-1 rounded-full text-xs font-bold bg-purple-100 text-purple-700">
                                {job.type}
                              </span>
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-2">
                                <span className="text-gray-700 text-sm font-medium">
                                  {job.deadline
                                    ? new Date(
                                        job.deadline
                                      ).toLocaleDateString()
                                    : "N/A"}
                                </span>
                                {isDeadlineClose(job.deadline) &&
                                  job.status === "Open" && (
                                    <AlertCircle
                                      size={16}
                                      className="text-orange-500"
                                    />
                                  )}
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <span
                                className={`px-3 py-1 rounded-full text-xs font-bold ${
                                  job.status === "Open"
                                    ? "bg-green-100 text-green-700"
                                    : "bg-gray-100 text-gray-700"
                                }`}
                              >
                                {job.status}
                              </span>
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-2">
                                <button
                                  onClick={() => {
                                    setSelectedJob(job);
                                    setActiveView("view-job");
                                  }}
                                  className="p-2 rounded-xl hover:bg-purple-50 text-purple-600 transition-colors"
                                  title="View Details"
                                >
                                  <Eye size={18} />
                                </button>
                                <button
                                  onClick={() => handleEdit(job)}
                                  className="p-2 rounded-xl hover:bg-green-50 text-green-600 transition-colors"
                                  title="Edit Job"
                                >
                                  <Edit2 size={18} />
                                </button>
                                <button
                                  onClick={() => handleDelete(job)}
                                  className="p-2 rounded-xl hover:bg-red-50 text-red-600 transition-colors"
                                  title="Delete Job"
                                >
                                  <Trash2 size={18} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* Add/Edit Job Form */}
            {(activeView === "add-job" || activeView === "edit-job") && (
              <div>
                <div className="mb-8">
                  <button
                    onClick={() => {
                      resetForm();
                      setActiveView("all-jobs");
                    }}
                    className="flex items-center gap-2 text-gray-600 hover:text-purple-600 mb-4 font-bold transition-colors"
                  >
                    <ArrowLeft size={20} />
                    Back to Jobs
                  </button>
                  <h2 className="text-4xl font-bold text-gray-900 mb-2">
                    {selectedJob ? "Edit Job Posting" : "Add New Job Posting"}
                  </h2>
                  <p className="text-gray-600 text-lg">
                    Fill in the details to{" "}
                    {selectedJob ? "update the" : "create a new"} job
                    opportunity
                  </p>
                </div>

                <div className="bg-white rounded-2xl border-2 border-purple-100 p-8 shadow-sm">
                  <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2">
                          Job Title *
                        </label>
                        <input
                          type="text"
                          name="title"
                          value={formData.title}
                          onChange={handleInputChange}
                          className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 font-medium"
                          placeholder="e.g., Software Engineering Intern"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2">
                          Company Name *
                        </label>
                        <input
                          type="text"
                          name="company"
                          value={formData.company}
                          onChange={handleInputChange}
                          className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 font-medium"
                          placeholder="e.g., Google"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2">
                          Location *
                        </label>
                        <input
                          type="text"
                          name="location"
                          value={formData.location}
                          onChange={handleInputChange}
                          className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 font-medium"
                          placeholder="e.g., Mountain View, CA"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2">
                          Job Type *
                        </label>
                        <select
                          name="type"
                          value={formData.type}
                          onChange={handleInputChange}
                          className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 font-semibold"
                          required
                        >
                          <option value="Internship">Internship</option>
                          <option value="Full-time">Full-time</option>
                          <option value="Part-time">Part-time</option>
                          <option value="Remote">Remote</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2">
                          Application Deadline *
                        </label>
                        <input
                          type="date"
                          name="deadline"
                          value={formData.deadline}
                          onChange={handleInputChange}
                          className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 font-medium"
                          required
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
                          className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 font-semibold"
                          required
                        >
                          <option value="Open">Open</option>
                          <option value="Closed">Closed</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">
                        Salary Range
                      </label>
                      <input
                        type="text"
                        name="salary"
                        value={formData.salary}
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 font-medium"
                        placeholder="e.g., $8,000/month or $120,000 - $160,000"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">
                        Job Description *
                      </label>
                      <textarea
                        name="description"
                        value={formData.description}
                        onChange={handleInputChange}
                        rows="5"
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 font-medium"
                        placeholder="Describe the role, responsibilities, and what makes this opportunity exciting..."
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">
                        Requirements *
                      </label>
                      <textarea
                        name="requirements"
                        value={formData.requirements}
                        onChange={handleInputChange}
                        rows="4"
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 font-medium"
                        placeholder="List the key qualifications and skills needed..."
                        required
                      />
                    </div>

                    <div className="flex gap-4 pt-4">
                      <button
                        type="submit"
                        className="px-8 py-3 bg-gradient-to-r from-purple-600 to-violet-600 text-white rounded-xl font-bold hover:shadow-xl transition-all flex items-center gap-2 shadow-lg"
                      >
                        <Save size={18} />
                        {selectedJob ? "Update Job" : "Save Job"}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          resetForm();
                          setActiveView("all-jobs");
                        }}
                        className="px-8 py-3 border-2 border-gray-300 text-gray-700 rounded-xl font-bold hover:border-gray-400 hover:bg-gray-50 transition-all"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {/* View Job Details */}
            {activeView === "view-job" && selectedJob && (
              <div>
                <div className="mb-8">
                  <button
                    onClick={() => {
                      setSelectedJob(null);
                      setActiveView("all-jobs");
                    }}
                    className="flex items-center gap-2 text-gray-600 hover:text-purple-600 mb-4 font-bold transition-colors"
                  >
                    <ArrowLeft size={20} />
                    Back to List
                  </button>
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-4xl font-bold text-gray-900 mb-2">
                        {selectedJob.title}
                      </h2>
                      <p className="text-gray-600 text-lg font-medium">
                        {selectedJob.company}
                      </p>
                    </div>
                    <div className="flex gap-3">
                      <button
                        onClick={() => handleEdit(selectedJob)}
                        className="px-6 py-3 bg-gradient-to-r from-purple-600 to-violet-600 text-white rounded-xl font-bold hover:shadow-xl transition-all flex items-center gap-2 shadow-lg"
                      >
                        <Edit2 size={18} />
                        Edit Job
                      </button>
                      <button
                        onClick={() => handleDelete(selectedJob)}
                        className="px-6 py-3 border-2 border-red-500 text-red-600 rounded-xl font-bold hover:bg-red-50 transition-all flex items-center gap-2"
                      >
                        <Trash2 size={18} />
                        Delete Job
                      </button>
                    </div>
                  </div>
                </div>

                <div className="grid gap-6">
                  <div className="bg-white rounded-2xl border-2 border-purple-100 p-8 shadow-sm">
                    <div className="grid md:grid-cols-2 gap-6 mb-8">
                      <div className="flex items-center gap-4 p-5 bg-gradient-to-br from-purple-50 to-violet-50 rounded-2xl border border-purple-100">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-violet-600 flex items-center justify-center shadow-lg">
                          <Building2 size={22} className="text-white" />
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 font-bold uppercase tracking-wide">
                            Company
                          </p>
                          <p className="text-sm font-bold text-gray-900">
                            {selectedJob.company}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-4 p-5 bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl border border-green-100">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center shadow-lg">
                          <MapPin size={22} className="text-white" />
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 font-bold uppercase tracking-wide">
                            Location
                          </p>
                          <p className="text-sm font-bold text-gray-900">
                            {selectedJob.location}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-4 p-5 bg-gradient-to-br from-blue-50 to-cyan-50 rounded-2xl border border-blue-100">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center shadow-lg">
                          <Briefcase size={22} className="text-white" />
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 font-bold uppercase tracking-wide">
                            Job Type
                          </p>
                          <p className="text-sm font-bold text-gray-900">
                            {selectedJob.type}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-4 p-5 bg-gradient-to-br from-orange-50 to-amber-50 rounded-2xl border border-orange-100">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-500 to-amber-600 flex items-center justify-center shadow-lg">
                          <Calendar size={22} className="text-white" />
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 font-bold uppercase tracking-wide">
                            Deadline
                          </p>
                          <p className="text-sm font-bold text-gray-900">
                            {selectedJob.deadline
                              ? new Date(
                                  selectedJob.deadline
                                ).toLocaleDateString()
                              : "N/A"}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-6">
                      <div>
                        <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                          <FileText size={22} className="text-purple-600" />
                          Job Description
                        </h3>
                        <p className="text-gray-700 leading-relaxed font-medium">
                          {selectedJob.description}
                        </p>
                      </div>

                      <div>
                        <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                          <CheckCircle size={22} className="text-green-600" />
                          Requirements
                        </h3>
                        <p className="text-gray-700 leading-relaxed font-medium">
                          {selectedJob.requirements}
                        </p>
                      </div>

                      {selectedJob.salary && (
                        <div>
                          <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                            <TrendingUp size={22} className="text-purple-600" />
                            Salary Range
                          </h3>
                          <p className="text-gray-700 leading-relaxed font-medium">
                            {selectedJob.salary}
                          </p>
                        </div>
                      )}

                      <div className="pt-6 border-t-2 border-purple-100">
                        <div className="flex items-center gap-4">
                          <span className="text-sm text-gray-600 font-bold">
                            Status:
                          </span>
                          <span
                            className={`px-5 py-2 rounded-xl text-sm font-bold ${
                              selectedJob.status === "Open"
                                ? "bg-green-100 text-green-700"
                                : "bg-gray-100 text-gray-700"
                            }`}
                          >
                            {selectedJob.status}
                          </span>
                          {isDeadlineClose(selectedJob.deadline) &&
                            selectedJob.status === "Open" && (
                              <span className="px-5 py-2 rounded-xl text-sm font-bold bg-orange-100 text-orange-700 flex items-center gap-2">
                                <AlertCircle size={16} />
                                Deadline Approaching
                              </span>
                            )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Search & Filter */}
            {activeView === "search-filter" && (
              <div>
                <div className="mb-8">
                  <h2 className="text-4xl font-bold text-gray-900 mb-2">
                    Search & Filter Jobs
                  </h2>
                  <p className="text-gray-600 text-lg">
                    Find specific job postings using advanced filters
                  </p>
                </div>

                <div className="bg-white rounded-2xl border-2 border-purple-100 p-6 mb-6 shadow-sm">
                  <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="md:col-span-2">
                      <label className="block text-sm font-bold text-gray-700 mb-2">
                        Keyword Search
                      </label>
                      <div className="relative">
                        <Search
                          size={18}
                          className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400"
                        />
                        <input
                          type="text"
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                          className="w-full pl-11 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 font-medium"
                          placeholder="Search by title, company, or location..."
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">
                        Job Type
                      </label>
                      <select
                        value={filterType}
                        onChange={(e) => setFilterType(e.target.value)}
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 font-semibold"
                      >
                        <option value="all">All Types</option>
                        <option value="Internship">Internship</option>
                        <option value="Full-time">Full-time</option>
                        <option value="Part-time">Part-time</option>
                        <option value="Remote">Remote</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">
                        Application Status
                      </label>
                      <select
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value)}
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 font-semibold"
                      >
                        <option value="all">All Status</option>
                        <option value="Open">Open</option>
                        <option value="Closed">Closed</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">
                        Location
                      </label>
                      <input
                        type="text"
                        value={filterLocation}
                        onChange={(e) => setFilterLocation(e.target.value)}
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 font-medium"
                        placeholder="Filter by location..."
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">
                        Sort By
                      </label>
                      <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 font-semibold"
                      >
                        <option value="none">Default</option>
                        <option value="deadline-asc">
                          Deadline (Earliest First)
                        </option>
                        <option value="deadline-desc">
                          Deadline (Latest First)
                        </option>
                        <option value="company">Company Name</option>
                        <option value="title">Job Title</option>
                      </select>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between">
                    <p className="text-sm text-gray-600 font-medium">
                      Found{" "}
                      <span className="font-bold text-gray-900">
                        {filteredJobs.length}
                      </span>{" "}
                      job{filteredJobs.length !== 1 ? "s" : ""} matching your
                      criteria
                    </p>
                    <button
                      onClick={clearAllFilters}
                      className="text-sm text-purple-600 font-bold hover:text-purple-700"
                    >
                      Clear All Filters
                    </button>
                  </div>
                </div>

                <div className="grid gap-4">
                  {filteredJobs.length > 0 ? (
                    filteredJobs.map((job) => (
                      <div
                        key={job.id}
                        className="card-hover bg-white rounded-2xl border-2 border-purple-100 p-6 shadow-sm"
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-3">
                              <h3 className="text-xl font-bold text-gray-900">
                                {job.title}
                              </h3>
                              <span
                                className={`px-3 py-1 rounded-full text-xs font-bold ${
                                  job.status === "Open"
                                    ? "bg-green-100 text-green-700"
                                    : "bg-gray-100 text-gray-700"
                                }`}
                              >
                                {job.status}
                              </span>
                              {isDeadlineClose(job.deadline) &&
                                job.status === "Open" && (
                                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-orange-100 text-orange-700 flex items-center gap-1">
                                    <AlertCircle size={12} />
                                    Closing Soon
                                  </span>
                                )}
                            </div>

                            <div className="grid md:grid-cols-4 gap-4 mb-4">
                              <div className="flex items-center gap-2 text-gray-600">
                                <Building2
                                  size={16}
                                  className="text-purple-600"
                                />
                                <span className="text-sm font-medium">
                                  {job.company}
                                </span>
                              </div>
                              <div className="flex items-center gap-2 text-gray-600">
                                <MapPin size={16} className="text-green-600" />
                                <span className="text-sm font-medium">
                                  {job.location}
                                </span>
                              </div>
                              <div className="flex items-center gap-2 text-gray-600">
                                <Briefcase
                                  size={16}
                                  className="text-blue-600"
                                />
                                <span className="text-sm font-medium">
                                  {job.type}
                                </span>
                              </div>
                              <div className="flex items-center gap-2 text-gray-600">
                                <Calendar
                                  size={16}
                                  className="text-orange-600"
                                />
                                <span className="text-sm font-medium">
                                  {job.deadline
                                    ? new Date(
                                        job.deadline
                                      ).toLocaleDateString()
                                    : "N/A"}
                                </span>
                              </div>
                            </div>

                            <p className="text-gray-600 text-sm line-clamp-2 font-medium">
                              {job.description}
                            </p>
                          </div>

                          <div className="flex items-center gap-2 ml-4">
                            <button
                              onClick={() => {
                                setSelectedJob(job);
                                setActiveView("view-job");
                              }}
                              className="p-2 rounded-xl hover:bg-purple-50 text-purple-600 transition-colors"
                              title="View Details"
                            >
                              <Eye size={18} />
                            </button>
                            <button
                              onClick={() => handleEdit(job)}
                              className="p-2 rounded-xl hover:bg-green-50 text-green-600 transition-colors"
                              title="Edit Job"
                            >
                              <Edit2 size={18} />
                            </button>
                            <button
                              onClick={() => handleDelete(job)}
                              className="p-2 rounded-xl hover:bg-red-50 text-red-600 transition-colors"
                              title="Delete Job"
                            >
                              <Trash2 size={18} />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="bg-white rounded-2xl border-2 border-purple-100 p-12 text-center shadow-sm">
                      <div className="w-20 h-20 rounded-2xl bg-purple-50 flex items-center justify-center mx-auto mb-4">
                        <Search size={36} className="text-purple-400" />
                      </div>
                      <h3 className="text-xl font-bold text-gray-900 mb-2">
                        No jobs found
                      </h3>
                      <p className="text-gray-600 mb-6 font-medium">
                        Try adjusting your search or filters
                      </p>
                      <button
                        onClick={clearAllFilters}
                        className="px-8 py-3 bg-gradient-to-r from-purple-600 to-violet-600 text-white rounded-xl font-bold hover:shadow-xl transition-all shadow-lg"
                      >
                        Clear All Filters
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Deadline Tracking */}
            {activeView === "deadline-tracking" && (
              <div>
                <div className="mb-8">
                  <h2 className="text-4xl font-bold text-gray-900 mb-2">
                    Application Deadline Tracking
                  </h2>
                  <p className="text-gray-600 text-lg">
                    Monitor jobs with approaching deadlines and manage urgent
                    applications
                  </p>
                </div>

                <div className="grid md:grid-cols-3 gap-6 mb-8">
                  <div className="bg-white rounded-2xl border-2 border-red-200 p-6 shadow-sm">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-bold text-gray-900">
                        Urgent (≤ 3 days)
                      </h3>
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-red-500 to-rose-600 flex items-center justify-center shadow-lg">
                        <AlertCircle size={22} className="text-white" />
                      </div>
                    </div>
                    <p className="text-4xl font-bold text-red-600">
                      {
                        jobs.filter((j) => {
                          if (!j.deadline) return false;
                          const days = Math.ceil(
                            (new Date(j.deadline) - new Date()) /
                              (1000 * 60 * 60 * 24)
                          );
                          return days <= 3 && days >= 0 && j.status === "Open";
                        }).length
                      }
                    </p>
                    <p className="text-sm text-gray-600 mt-2 font-medium">
                      jobs closing soon
                    </p>
                  </div>

                  <div className="bg-white rounded-2xl border-2 border-orange-200 p-6 shadow-sm">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-bold text-gray-900">
                        Warning (4-7 days)
                      </h3>
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-500 to-amber-600 flex items-center justify-center shadow-lg">
                        <Clock size={22} className="text-white" />
                      </div>
                    </div>
                    <p className="text-4xl font-bold text-orange-600">
                      {
                        jobs.filter((j) => {
                          if (!j.deadline) return false;
                          const days = Math.ceil(
                            (new Date(j.deadline) - new Date()) /
                              (1000 * 60 * 60 * 24)
                          );
                          return days > 3 && days <= 7 && j.status === "Open";
                        }).length
                      }
                    </p>
                    <p className="text-sm text-gray-600 mt-2 font-medium">
                      jobs need attention
                    </p>
                  </div>

                  <div className="bg-white rounded-2xl border-2 border-green-200 p-6 shadow-sm">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-bold text-gray-900">
                        Safe (> 7 days)
                      </h3>
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center shadow-lg">
                        <CheckCircle size={22} className="text-white" />
                      </div>
                    </div>
                    <p className="text-4xl font-bold text-green-600">
                      {
                        jobs.filter((j) => {
                          if (!j.deadline) return false;
                          const days = Math.ceil(
                            (new Date(j.deadline) - new Date()) /
                              (1000 * 60 * 60 * 24)
                          );
                          return days > 7 && j.status === "Open";
                        }).length
                      }
                    </p>
                    <p className="text-sm text-gray-600 mt-2 font-medium">
                      jobs with time
                    </p>
                  </div>
                </div>

                {/* Sorted by Deadline */}
                <div className="bg-white rounded-2xl border-2 border-purple-100 overflow-hidden shadow-sm">
                  <div className="px-6 py-4 border-b-2 border-purple-100 flex items-center justify-between bg-gradient-to-r from-purple-50 to-violet-50">
                    <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                      <ArrowUpDown size={22} />
                      All Jobs Sorted by Deadline
                    </h3>
                    <span className="text-sm text-gray-600 font-bold">
                      {jobs.filter((j) => j.status === "Open").length} open
                      positions
                    </span>
                  </div>
                  <div className="divide-y divide-gray-100">
                    {jobs
                      .filter((j) => j.status === "Open")
                      .sort(
                        (a, b) => new Date(a.deadline) - new Date(b.deadline)
                      )
                      .map((job) => {
                        const days = Math.ceil(
                          (new Date(job.deadline) - new Date()) /
                            (1000 * 60 * 60 * 24)
                        );
                        const isPastDeadline = days < 0;
                        const isUrgent = days <= 3 && days >= 0;
                        const isWarning = days > 3 && days <= 7;

                        return (
                          <div
                            key={job.id}
                            className={`px-6 py-4 hover:bg-purple-50 transition-colors ${
                              isPastDeadline
                                ? "bg-red-50"
                                : isUrgent
                                ? "bg-red-50"
                                : isWarning
                                ? "bg-orange-50"
                                : ""
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex-1">
                                <div className="flex items-center gap-3 mb-2">
                                  <h4 className="font-bold text-gray-900">
                                    {job.title}
                                  </h4>
                                  {isPastDeadline ? (
                                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-red-600 text-white flex items-center gap-1">
                                      <X size={12} />
                                      Expired
                                    </span>
                                  ) : isUrgent ? (
                                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-red-100 text-red-700 flex items-center gap-1">
                                      <AlertCircle size={12} />
                                      Urgent - {days} day{days !== 1 ? "s" : ""}{" "}
                                      left
                                    </span>
                                  ) : isWarning ? (
                                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-orange-100 text-orange-700 flex items-center gap-1">
                                      <Clock size={12} />
                                      {days} days left
                                    </span>
                                  ) : (
                                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-green-100 text-green-700">
                                      {days} days left
                                    </span>
                                  )}
                                </div>
                                <div className="flex items-center gap-4 text-sm text-gray-600 font-medium">
                                  <span className="flex items-center gap-1">
                                    <Building2 size={14} />
                                    {job.company}
                                  </span>
                                  <span className="flex items-center gap-1">
                                    <MapPin size={14} />
                                    {job.location}
                                  </span>
                                  <span className="flex items-center gap-1 font-bold">
                                    <Calendar size={14} />
                                    {job.deadline
                                      ? new Date(
                                          job.deadline
                                        ).toLocaleDateString()
                                      : "N/A"}
                                  </span>
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                <button
                                  onClick={() => {
                                    setSelectedJob(job);
                                    setActiveView("view-job");
                                  }}
                                  className="p-2 rounded-xl hover:bg-purple-50 text-purple-600 transition-colors"
                                  title="View Details"
                                >
                                  <Eye size={18} />
                                </button>
                                <button
                                  onClick={() => handleEdit(job)}
                                  className="p-2 rounded-xl hover:bg-green-50 text-green-600 transition-colors"
                                  title="Edit"
                                >
                                  <Edit2 size={18} />
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Delete Confirmation Modal */}
          {showDeleteModal && (
            <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
              <div className="bg-white rounded-3xl max-w-md w-full p-8 shadow-2xl border-2 border-purple-100">
                <div className="w-20 h-20 rounded-2xl bg-red-100 flex items-center justify-center mx-auto mb-6">
                  <Trash2 size={36} className="text-red-600" />
                </div>

                <h3 className="text-2xl font-bold text-gray-900 text-center mb-3">
                  Delete Job Posting?
                </h3>
                <p className="text-gray-600 text-center mb-8 font-medium">
                  Are you sure you want to delete{" "}
                  <span className="font-bold">{selectedJob?.title}</span> at{" "}
                  {selectedJob?.company}? This action cannot be undone.
                </p>

                <div className="flex gap-4">
                  <button
                    onClick={() => {
                      setShowDeleteModal(false);
                      setSelectedJob(null);
                    }}
                    className="flex-1 px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-xl font-bold hover:border-gray-400 hover:bg-gray-50 transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={confirmDelete}
                    className="flex-1 px-6 py-3 bg-red-600 text-white rounded-xl font-bold hover:bg-red-700 hover:shadow-xl transition-all shadow-lg"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </>
  );
}
