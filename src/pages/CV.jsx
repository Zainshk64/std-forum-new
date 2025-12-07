import React, { useState, useEffect } from "react";
import {
  LayoutDashboard,
  Shield,
  FileText,
  Grid3x3,
  BookOpen,
  ClipboardList,
  AlertTriangle,
  CheckCircle,
  TrendingUp,
  ArrowLeft,
  Search,
  Filter,
  Plus,
  Edit2,
  Trash2,
  Eye,
  Save,
  X,
  Target,
  Activity,
  Lock,
  Server,
  Database,
  UserCheck,
  Award,
  Layers,
  GitBranch,
  BarChart3,
  Zap,
  Globe,
  Users,
  Settings,
  Download,
  Bell,
  User,
  Key,
  Clock,
  Calendar,
  CheckSquare,
  AlertCircle,
  FileDown,
  Mail,
  Upload,
  File,
  Star,
  AlertOctagon,
  ThumbsUp,
  ThumbsDown,
  PieChart,
  BarChart,
  LineChart,
  RefreshCw,
  ShieldCheck,
  Zap as Lightning,
  Sparkles,
  Building2,
  MapPin,
  ChevronRight,
  ArrowUpDown,
  Menu,
  ChevronDown,
  ChevronUp,
  Tag,
  List,
  Layout,
  Briefcase,
  Home,
} from "lucide-react";
import { Link } from "react-router";
import toast, { Toaster } from "react-hot-toast";

// API Configuration
const API_BASE_URL = "http://localhost:5000";

// Helper function for API calls with auth
const apiCall = async (endpoint, options = {}) => {
  const token = localStorage.getItem("authToken");
  const config = {
    headers: {
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
    ...options,
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "API call failed");
  }

  return data;
};

export default function CVReviewDashboard() {
  const [activeView, setActiveView] = useState("dashboard");
  const [selectedCV, setSelectedCV] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterScore, setFilterScore] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [notifications, setNotifications] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [cvReviews, setCvReviews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");

  const [uploadForm, setUploadForm] = useState({
    fileName: "",
    targetRole: "",
    experienceLevel: "Junior",
  });

  const [uploadedFile, setUploadedFile] = useState(null);

  // Experience level options
  const experienceLevelOptions = [
    "Entry",
    "Junior",
    "Mid-Level",
    "Senior",
    "Lead",
    "Executive",
  ];

  // Load initial data
  useEffect(() => {
    const initializeDashboard = async () => {
      try {
        setLoading(true);

        // Get current user
        try {
          const userData = await apiCall("/api/auth/me");
          setCurrentUser(userData.data);
        } catch (err) {
          // Set default user if not authenticated
          setCurrentUser({ name: "User", role: "user" });
        }

        // Load CV reviews from localStorage (or API if available)
        const savedReviews = localStorage.getItem("cvReviews");
        if (savedReviews) {
          setCvReviews(JSON.parse(savedReviews));
        }
      } catch (err) {
        console.error("Initialization error:", err);
      } finally {
        setLoading(false);
      }
    };

    initializeDashboard();
  }, []);

  // Save CV reviews to localStorage whenever they change
  useEffect(() => {
    if (cvReviews.length > 0) {
      localStorage.setItem("cvReviews", JSON.stringify(cvReviews));
    }
  }, [cvReviews]);

  // Filter CV reviews
  const filteredCVs = cvReviews.filter((cv) => {
    const matchesSearch =
      cv.fileName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      cv.metadata?.targetRole?.toLowerCase().includes(searchTerm.toLowerCase());
    const score = cv.analysis?.overallScore || 0;
    const matchesScore =
      filterScore === "all" ||
      (filterScore === "high" && score >= 80) ||
      (filterScore === "medium" && score >= 60 && score < 80) ||
      (filterScore === "low" && score < 60);
    const matchesStatus = filterStatus === "all" || cv.status === filterStatus;
    return matchesSearch && matchesScore && matchesStatus;
  });

  // Handle file upload
  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (file && file.type === "application/pdf") {
      if (file.size > 10 * 1024 * 1024) {
        toast.error("File size must be less than 10MB");
        return;
      }
      setUploadedFile(file);
      setUploadForm({
        ...uploadForm,
        fileName: file.name,
      });
      toast.success("PDF file selected successfully!");
    } else {
      toast.error("Please upload a PDF file only.");
    }
  };

  // Handle drag and drop
  const handleDragOver = (e) => {
    e.preventDefault();
    e.currentTarget.classList.add("dragover");
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.currentTarget.classList.remove("dragover");
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.currentTarget.classList.remove("dragover");
    const file = e.dataTransfer.files[0];
    if (file && file.type === "application/pdf") {
      if (file.size > 10 * 1024 * 1024) {
        toast.error("File size must be less than 10MB");
        return;
      }
      setUploadedFile(file);
      setUploadForm({
        ...uploadForm,
        fileName: file.name,
      });
      toast.success("PDF file dropped successfully!");
    } else {
      toast.error("Please upload a PDF file only.");
    }
  };

  // Submit CV for analysis
  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    if (!uploadedFile) {
      toast.error("Please select a PDF file to upload.");
      return;
    }

    if (!uploadForm.targetRole.trim()) {
      toast.error("Please enter a target role.");
      return;
    }

    setIsProcessing(true);

    const loadingToast = toast.loading("Analyzing your CV with AI...");

    try {
      const formData = new FormData();
      formData.append("cv", uploadedFile);
      formData.append("targetRole", uploadForm.targetRole);
      formData.append("experienceLevel", uploadForm.experienceLevel);

      const token = localStorage.getItem("authToken");
      const response = await fetch(`${API_BASE_URL}/api/cv-review/analyze`, {
        method: "POST",
        headers: {
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Upload failed");
      }

      toast.dismiss(loadingToast);
      toast.success("CV analysis completed successfully!");

      // Add new CV to list
      const newCV = {
        ...data.data,
        id: data.data._id || Date.now().toString(),
      };
      setCvReviews([newCV, ...cvReviews]);

      // Navigate to view the results
      setSelectedCV(newCV);
      setActiveView("view-cv");
      setActiveTab("overview");

      // Reset form
      setUploadedFile(null);
      setUploadForm({
        fileName: "",
        targetRole: "",
        experienceLevel: "Junior",
      });
    } catch (err) {
      toast.dismiss(loadingToast);
      toast.error(err.message || "Failed to analyze CV");
      console.error("Upload error:", err);
    } finally {
      setIsProcessing(false);
    }
  };

  // Delete CV
  const handleDelete = (cv) => {
    setSelectedCV(cv);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    try {
      setCvReviews(
        cvReviews.filter(
          (cv) => cv._id !== selectedCV._id && cv.id !== selectedCV.id
        )
      );
      setShowDeleteModal(false);
      toast.success("CV review deleted successfully!");

      if (activeView === "view-cv") {
        setActiveView("cv-history");
      }
      setSelectedCV(null);
    } catch (err) {
      toast.error("Failed to delete CV review");
      console.error("Delete error:", err);
    }
  };

  // Download feedback
  const downloadFeedback = (cv) => {
    try {
      const analysis = cv.analysis || {};
      const metadata = cv.metadata || {};

      let reportContent = `CV ANALYSIS REPORT
${"=".repeat(50)}

FILE INFORMATION
----------------
File Name: ${cv.fileName}
Target Role: ${metadata.targetRole || "N/A"}
Experience Level: ${metadata.experienceLevel || "N/A"}
Analysis Date: ${new Date(cv.createdAt).toLocaleDateString()}
AI Model: ${metadata.aiModel || "N/A"}

SCORES
------
Overall Score: ${analysis.overallScore || 0}/100
ATS Score: ${analysis.atsScore || 0}/100
Formatting Score: ${analysis.formatting?.score || 0}/100
Industry Relevance: ${analysis.industrySpecific?.relevanceScore || 0}/100

SUMMARY
-------
${analysis.summary?.brief || "No summary available"}

Estimated Improvement Time: ${
        analysis.summary?.estimatedImprovementTime || "N/A"
      }

TOP 3 STRENGTHS
---------------
${(analysis.summary?.topThreeStrengths || [])
  .map((s, i) => `${i + 1}. ${s}`)
  .join("\n")}

TOP 3 IMPROVEMENTS NEEDED
-------------------------
${(analysis.summary?.topThreeImprovements || [])
  .map((s, i) => `${i + 1}. ${s}`)
  .join("\n")}

DETAILED STRENGTHS
------------------
${(analysis.strengths || [])
  .map((s) => `• [${s.impact}] ${s.category}: ${s.point}`)
  .join("\n")}

DETAILED WEAKNESSES
-------------------
${(analysis.weaknesses || [])
  .map(
    (w) =>
      `• [${w.severity}] ${w.category}: ${w.issue}\n  Suggestion: ${w.suggestion}`
  )
  .join("\n\n")}

FORMATTING ISSUES
-----------------
${(analysis.formatting?.issues || []).map((i) => `• ${i}`).join("\n")}

FORMATTING RECOMMENDATIONS
--------------------------
${(analysis.formatting?.recommendations || []).map((r) => `• ${r}`).join("\n")}

KEYWORDS FOUND
--------------
${(analysis.keywords?.found || []).join(", ")}

MISSING KEYWORDS
----------------
${(analysis.keywords?.missing || []).join(", ")}

INDUSTRY RELEVANT KEYWORDS
--------------------------
${(analysis.keywords?.industryRelevant || []).join(", ")}

KEYWORD SUGGESTIONS
-------------------
${(analysis.keywords?.suggestions || []).map((s) => `• ${s}`).join("\n")}

SECTIONS PRESENT
----------------
${(analysis.sections?.present || []).join(", ")}

MISSING SECTIONS
----------------
${(analysis.sections?.missing || []).join(", ")}

RECOMMENDED SECTION ORDER
-------------------------
${(analysis.sections?.order || []).map((s, i) => `${i + 1}. ${s}`).join("\n")}

SECTION RECOMMENDATIONS
-----------------------
${(analysis.sections?.recommendations || []).map((r) => `• ${r}`).join("\n")}

IMPROVEMENT ROADMAP
-------------------
${(analysis.improvementRoadmap || [])
  .map(
    (r) =>
      `[${r.priority}] ${r.action}\n  Expected Impact: ${r.expectedImpact}\n  Time Required: ${r.timeRequired}`
  )
  .join("\n\n")}

INDUSTRY-SPECIFIC RECOMMENDATIONS
---------------------------------
Industry: ${analysis.industrySpecific?.industry || "N/A"}
${(analysis.industrySpecific?.recommendations || [])
  .map((r) => `• ${r}`)
  .join("\n")}

COMPETITOR KEYWORDS TO CONSIDER
-------------------------------
${(analysis.industrySpecific?.competitorsKeywords || []).join(", ")}

${"=".repeat(50)}
Generated by CV AI Review System
`;

      const element = document.createElement("a");
      const file = new Blob([reportContent], { type: "text/plain" });
      element.href = URL.createObjectURL(file);
      element.download = `CV_Report_${cv.fileName.replace(".pdf", "")}_${
        new Date().toISOString().split("T")[0]
      }.txt`;
      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);

      toast.success("Feedback report downloaded successfully!");
    } catch (err) {
      console.error("Download error:", err);
      toast.error("Failed to download feedback");
    }
  };

  // Score color helper
  const getScoreColor = (score) => {
    if (score >= 80) return "bg-green-100 text-green-700";
    if (score >= 60) return "bg-yellow-100 text-yellow-700";
    return "bg-red-100 text-red-700";
  };

  const getScoreBgGradient = (score) => {
    if (score >= 80) return "from-green-500 to-emerald-600";
    if (score >= 60) return "from-yellow-500 to-orange-500";
    return "from-red-500 to-rose-600";
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-700";
      case "processing":
        return "bg-blue-100 text-blue-700";
      case "failed":
        return "bg-red-100 text-red-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const getSeverityColor = (severity) => {
    switch (severity?.toLowerCase()) {
      case "critical":
        return "bg-red-100 text-red-700 border-red-200";
      case "major":
        return "bg-orange-100 text-orange-700 border-orange-200";
      case "minor":
        return "bg-yellow-100 text-yellow-700 border-yellow-200";
      default:
        return "bg-gray-100 text-gray-700 border-gray-200";
    }
  };

  const getImpactColor = (impact) => {
    switch (impact?.toLowerCase()) {
      case "high":
        return "bg-green-100 text-green-700";
      case "medium":
        return "bg-blue-100 text-blue-700";
      case "low":
        return "bg-gray-100 text-gray-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority?.toLowerCase()) {
      case "immediate":
        return "bg-red-100 text-red-700 border-red-200";
      case "short-term":
        return "bg-orange-100 text-orange-700 border-orange-200";
      case "long-term":
        return "bg-blue-100 text-blue-700 border-blue-200";
      default:
        return "bg-gray-100 text-gray-700 border-gray-200";
    }
  };

  // Stats calculation
  const stats = [
    {
      icon: FileText,
      label: "Total CVs Reviewed",
      value: cvReviews.filter((cv) => cv.status === "completed").length,
      color: "from-purple-500 to-purple-600",
    },
    {
      icon: TrendingUp,
      label: "Average Score",
      value:
        cvReviews.filter((cv) => cv.status === "completed").length > 0
          ? Math.round(
              cvReviews
                .filter((cv) => cv.status === "completed")
                .reduce(
                  (acc, cv) => acc + (cv.analysis?.overallScore || 0),
                  0
                ) / cvReviews.filter((cv) => cv.status === "completed").length
            )
          : 0,
      color: "from-green-500 to-green-600",
    },
    {
      icon: Activity,
      label: "In Progress",
      value: cvReviews.filter((cv) => cv.status === "processing").length,
      color: "from-orange-500 to-orange-600",
    },
    {
      icon: CheckCircle,
      label: "High Scores (80+)",
      value: cvReviews.filter((cv) => (cv.analysis?.overallScore || 0) >= 80)
        .length,
      color: "from-violet-500 to-violet-600",
    },
  ];

  // Score meter component
  const ScoreMeter = ({ score, label, size = "default" }) => (
    <div className="flex items-center gap-2 sm:gap-3">
      <div
        className={`flex-1 bg-gray-200 rounded-full ${
          size === "small" ? "h-2" : "h-3"
        }`}
      >
        <div
          className={`${
            size === "small" ? "h-2" : "h-3"
          } rounded-full transition-all duration-500 ${
            score >= 80
              ? "bg-green-500"
              : score >= 60
              ? "bg-yellow-500"
              : "bg-red-500"
          }`}
          style={{ width: `${score}%` }}
        ></div>
      </div>
      <span
        className={`${
          size === "small" ? "text-xs" : "text-sm"
        } font-bold text-gray-700 w-10 sm:w-12`}
      >
        {score}/100
      </span>
      {label && (
        <span
          className={`${
            size === "small" ? "text-xs" : "text-sm"
          } text-gray-500 w-16 sm:w-20`}
        >
          {label}
        </span>
      )}
    </div>
  );

  // Circular Score Component
  const CircularScore = ({ score, label, size = 120 }) => {
    const circumference = 2 * Math.PI * 45;
    const strokeDashoffset = circumference - (score / 100) * circumference;

    return (
      <div className="flex flex-col items-center">
        <div className="relative" style={{ width: size, height: size }}>
          <svg className="transform -rotate-90" width={size} height={size}>
            <circle
              cx={size / 2}
              cy={size / 2}
              r="45"
              stroke="#e5e7eb"
              strokeWidth="8"
              fill="none"
            />
            <circle
              cx={size / 2}
              cy={size / 2}
              r="45"
              stroke={
                score >= 80 ? "#22c55e" : score >= 60 ? "#eab308" : "#ef4444"
              }
              strokeWidth="8"
              fill="none"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              className="transition-all duration-1000"
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-2xl sm:text-3xl font-bold text-gray-900">
              {score}
            </span>
          </div>
        </div>
        <span className="mt-2 text-sm font-medium text-gray-600">{label}</span>
      </div>
    );
  };

  return (
    <div
      className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-violet-50"
      style={{
        fontFamily:
          "'Space Grotesk', 'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
      }}
    >
      {/* Toast Container */}
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: "#363636",
            color: "#fff",
            borderRadius: "12px",
            padding: "16px",
            fontWeight: "500",
          },
          success: {
            iconTheme: {
              primary: "#22c55e",
              secondary: "#fff",
            },
          },
          error: {
            iconTheme: {
              primary: "#ef4444",
              secondary: "#fff",
            },
          },
        }}
      />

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

        .upload-area {
          border: 2px dashed #d1d5db;
          transition: all 0.3s ease;
        }

        .upload-area:hover {
          border-color: #7c3aed;
          background-color: #faf5ff;
        }

        .upload-area.dragover {
          border-color: #7c3aed;
          background-color: #f3e8ff;
        }

        .tab-button {
          transition: all 0.2s ease;
        }

        .tab-button.active {
          background: linear-gradient(135deg, #7c3aed 0%, #a855f7 100%);
          color: white;
          box-shadow: 0 4px 12px rgba(124, 58, 237, 0.3);
        }

        @media (max-width: 768px) {
          .sidebar-mobile {
            transform: translateX(-100%);
            transition: transform 0.3s ease;
          }
          .sidebar-mobile.open {
            transform: translateX(0);
          }
        }
      `}</style>

      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-white border-b border-gray-200 z-50 flex items-center justify-between px-4">
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-2 rounded-xl hover:bg-purple-50 transition-colors"
        >
          <Menu size={24} className="text-gray-700" />
        </button>
        <Link to="/">
          <img
            src="https://res.cloudinary.com/daljxhxzf/image/upload/v1764182404/logo2_vdzczy.png"
            alt="PitchDeck Logo"
            className="h-8"
          />
        </Link>
        <div className="w-10" />
      </div>

      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/50 z-40"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div
        className={`fixed left-0 top-0 h-full w-64 bg-white border-r border-gray-200 z-50 shadow-lg sidebar-mobile lg:transform-none ${
          sidebarOpen ? "open" : ""
        }`}
      >
        <div className="p-6 border-b border-gray-200">
          <Link to="/student" onClick={() => setSidebarOpen(false)}>
            <img
              src="https://res.cloudinary.com/daljxhxzf/image/upload/v1764182404/logo2_vdzczy.png"
              alt="PitchDeck Logo"
              className="h-10"
            />
          </Link>
          <p className="text-sm mt-3 text-gray-500 font-medium">
            AI-Powered CV Review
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
          <button
            onClick={() => {
              setActiveView("dashboard");
              setSidebarOpen(false);
            }}
            className={`sidebar-item w-full cursor-pointer flex items-center gap-3 px-4 py-3 rounded-xl font-semibold text-sm ${
              activeView === "dashboard" ? "active text-white" : "text-gray-700"
            }`}
          >
            <LayoutDashboard size={20} />
            <span>Dashboard</span>
          </button>

          <button
            onClick={() => {
              setActiveView("upload");
              setSidebarOpen(false);
            }}
            className={`sidebar-item w-full cursor-pointer flex items-center gap-3 px-4 py-3 rounded-xl font-semibold text-sm ${
              activeView === "upload" ? "active text-white" : "text-gray-700"
            }`}
          >
            <Upload size={20} />
            <span>Upload CV</span>
          </button>

          <button
            onClick={() => {
              setActiveView("cv-history");
              setSidebarOpen(false);
            }}
            className={`sidebar-item w-full flex cursor-pointer items-center gap-3 px-4 py-3 rounded-xl font-semibold text-sm ${
              activeView === "cv-history"
                ? "active text-white"
                : "text-gray-700"
            }`}
          >
            <FileText size={20} />
            <span>CV History</span>
          </button>

          <button
            onClick={() => {
              setActiveView("analytics");
              setSidebarOpen(false);
            }}
            className={`sidebar-item w-full flex cursor-pointer items-center gap-3 px-4 py-3 rounded-xl font-semibold text-sm ${
              activeView === "analytics" ? "active text-white" : "text-gray-700"
            }`}
          >
            <BarChart3 size={20} />
            <span>Analytics</span>
          </button>
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200 bg-gradient-to-br from-purple-50 to-violet-50">
          {currentUser && (
            <div className="flex items-center gap-3 px-4 py-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-violet-600 flex items-center justify-center text-white font-bold shadow-lg">
                {currentUser.name?.charAt(0).toUpperCase() || "U"}
              </div>
              <div>
                <p className="text-sm font-bold text-gray-900">
                  {currentUser.name || "User"}
                </p>
                <p className="text-xs text-gray-500 font-medium capitalize">
                  {currentUser.role || "user"}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="lg:ml-64 p-4 sm:p-6 lg:p-8 pt-20 lg:pt-8">
        {/* Loading Spinner */}
        {loading && (
          <div className="flex justify-center items-center py-12">
            <RefreshCw size={32} className="text-purple-600 animate-spin" />
          </div>
        )}

        {/* Dashboard Overview */}
        {activeView === "dashboard" && !loading && (
          <div>
            <div className="mb-6 sm:mb-8">
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 mb-2">
                CV Analysis Dashboard
              </h2>
              <p className="text-gray-600 text-sm sm:text-base lg:text-lg">
                AI-powered CV review with automated feedback and ATS scoring.
              </p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6 mb-6 sm:mb-8">
              {stats.map((stat, i) => (
                <div
                  key={i}
                  className="card-hover bg-white rounded-xl sm:rounded-2xl p-4 sm:p-6 border-2 border-purple-100"
                >
                  <div
                    className={`w-10 h-10 sm:w-14 sm:h-14 rounded-lg sm:rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center mb-3 sm:mb-4 shadow-lg`}
                  >
                    <stat.icon size={20} className="text-white sm:hidden" />
                    <stat.icon
                      size={28}
                      className="text-white hidden sm:block"
                    />
                  </div>
                  <p className="text-xs sm:text-sm text-gray-600 mb-1 sm:mb-2 font-medium">
                    {stat.label}
                  </p>
                  <p className="text-2xl sm:text-4xl font-bold gradient-text">
                    {stat.value}
                  </p>
                </div>
              ))}
            </div>

            {/* Quick Actions */}
            <div className="grid sm:grid-cols-2 gap-4 sm:gap-6 mb-6 sm:mb-8">
              <div className="card-hover bg-white rounded-xl sm:rounded-2xl p-4 sm:p-6 border-2 border-purple-100">
                <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-3 sm:mb-4 flex items-center gap-2">
                  <Upload size={20} className="text-purple-600" />
                  Quick Upload
                </h3>
                <p className="text-gray-600 mb-4 font-medium text-sm sm:text-base">
                  Upload a CV for AI analysis and get instant feedback
                </p>
                <button
                  onClick={() => setActiveView("upload")}
                  className="w-full px-4 sm:px-6 py-3 sm:py-4 bg-gradient-to-r from-purple-600 to-violet-600 text-white rounded-xl font-bold hover:shadow-xl transition-all shadow-lg text-sm sm:text-base"
                >
                  Upload CV
                </button>
              </div>

              <div className="card-hover bg-white rounded-xl sm:rounded-2xl p-4 sm:p-6 border-2 border-purple-100">
                <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-3 sm:mb-4 flex items-center gap-2">
                  <BarChart3 size={20} className="text-green-600" />
                  View Analytics
                </h3>
                <p className="text-gray-600 mb-4 font-medium text-sm sm:text-base">
                  See trends and insights from all CV reviews
                </p>
                <button
                  onClick={() => setActiveView("analytics")}
                  className="w-full px-4 sm:px-6 py-3 sm:py-4 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl font-bold hover:shadow-xl transition-all shadow-lg text-sm sm:text-base"
                >
                  View Analytics
                </button>
              </div>
            </div>

            {/* Recent Reviews */}
            <div className="bg-white rounded-xl sm:rounded-2xl border-2 border-purple-100 overflow-hidden shadow-sm">
              <div className="px-4 sm:px-6 py-4 border-b border-gray-200 flex items-center justify-between bg-gradient-to-r from-purple-50 to-violet-50">
                <h3 className="text-lg sm:text-xl font-bold text-gray-900">
                  Recent CV Reviews
                </h3>
                <button
                  onClick={() => setActiveView("cv-history")}
                  className="text-sm text-purple-600 font-bold hover:text-purple-700 flex items-center gap-1"
                >
                  View All <ChevronRight size={16} />
                </button>
              </div>
              <div className="divide-y divide-gray-100">
                {cvReviews.length > 0 ? (
                  cvReviews.slice(0, 5).map((cv) => (
                    <div
                      key={cv._id || cv.id}
                      className="px-4 sm:px-6 py-4 hover:bg-purple-50 transition-colors"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2 mb-2">
                            <h4 className="font-bold text-gray-900 truncate text-sm sm:text-base">
                              {cv.fileName}
                            </h4>
                            <span
                              className={`px-2 sm:px-3 py-1 rounded-full text-xs font-bold ${getStatusColor(
                                cv.status
                              )}`}
                            >
                              {cv.status}
                            </span>
                            {(cv.analysis?.overallScore || 0) >= 80 && (
                              <span className="px-2 sm:px-3 py-1 rounded-full text-xs font-bold bg-green-100 text-green-700 flex items-center gap-1">
                                <CheckCircle size={12} />
                                High Score
                              </span>
                            )}
                          </div>
                          <div className="flex flex-wrap items-center gap-2 sm:gap-4 text-xs sm:text-sm text-gray-600 font-medium">
                            <span className="flex items-center gap-1">
                              <Briefcase size={14} />
                              {cv.metadata?.targetRole || "N/A"}
                            </span>
                            <span className="flex items-center gap-1">
                              <Star size={14} />
                              Score: {cv.analysis?.overallScore || 0}
                            </span>
                            <span className="flex items-center gap-1">
                              <Calendar size={14} />
                              {new Date(cv.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => {
                              setSelectedCV(cv);
                              setActiveView("view-cv");
                              setActiveTab("overview");
                            }}
                            className="p-2 rounded-xl hover:bg-purple-100 text-purple-600 transition-colors"
                            title="View Details"
                          >
                            <Eye size={18} />
                          </button>
                          {cv.status === "completed" && (
                            <button
                              onClick={() => downloadFeedback(cv)}
                              className="p-2 rounded-xl hover:bg-green-100 text-green-600 transition-colors"
                              title="Download Feedback"
                            >
                              <Download size={18} />
                            </button>
                          )}
                          <button
                            onClick={() => handleDelete(cv)}
                            className="p-2 rounded-xl hover:bg-red-100 text-red-600 transition-colors"
                            title="Delete"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="px-6 py-12 text-center">
                    <FileText
                      size={48}
                      className="text-gray-300 mx-auto mb-4"
                    />
                    <p className="text-lg font-bold text-gray-400 mb-2">
                      No CV reviews yet
                    </p>
                    <p className="text-sm text-gray-400 mb-4">
                      Upload your first CV to get started
                    </p>
                    <button
                      onClick={() => setActiveView("upload")}
                      className="px-6 py-3 bg-gradient-to-r from-purple-600 to-violet-600 text-white rounded-xl font-bold hover:shadow-xl transition-all shadow-lg"
                    >
                      Upload CV
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Upload CV View */}
        {activeView === "upload" && !loading && (
          <div>
            <div className="mb-6 sm:mb-8">
              <button
                onClick={() => setActiveView("dashboard")}
                className="flex items-center gap-2 text-gray-600 hover:text-purple-600 mb-4 font-bold transition-colors text-sm sm:text-base"
              >
                <ArrowLeft size={20} />
                Back to Dashboard
              </button>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 mb-2">
                Upload CV for Analysis
              </h2>
              <p className="text-gray-600 text-sm sm:text-base lg:text-lg">
                Upload your CV in PDF format and get AI-powered feedback.
              </p>
            </div>

            <div className="grid lg:grid-cols-2 gap-6 lg:gap-8">
              {/* Upload Area */}
              <div className="bg-white rounded-xl sm:rounded-2xl border-2 border-purple-100 p-4 sm:p-6 lg:p-8 shadow-sm">
                <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <Upload size={22} className="text-purple-600" />
                  Upload CV
                </h3>

                <div
                  className="upload-area border-2 border-dashed border-gray-300 rounded-xl sm:rounded-2xl p-6 sm:p-8 text-center mb-6"
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                >
                  <Upload
                    size={40}
                    className="text-gray-400 mx-auto mb-4 sm:hidden"
                  />
                  <Upload
                    size={48}
                    className="text-gray-400 mx-auto mb-4 hidden sm:block"
                  />
                  <p className="text-gray-600 mb-2 font-medium text-sm sm:text-base">
                    Drag and drop your CV here
                  </p>
                  <p className="text-sm text-gray-500 mb-4">or</p>
                  <input
                    type="file"
                    accept=".pdf"
                    onChange={handleFileUpload}
                    className="hidden"
                    id="cv-upload"
                  />
                  <label
                    htmlFor="cv-upload"
                    className="inline-block px-4 sm:px-6 py-2 sm:py-3 bg-gradient-to-r from-purple-600 to-violet-600 text-white rounded-xl font-bold hover:shadow-xl transition-all cursor-pointer shadow-lg text-sm sm:text-base"
                  >
                    Choose PDF File
                  </label>
                  <p className="text-xs text-gray-500 mt-4 font-medium">
                    Maximum file size: 10MB
                  </p>
                </div>

                {uploadedFile && (
                  <div className="bg-green-50 border-2 border-green-200 rounded-xl sm:rounded-2xl p-4 mb-6">
                    <div className="flex items-center gap-3">
                      <CheckCircle size={20} className="text-green-600" />
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-green-800 text-sm sm:text-base">
                          File Selected
                        </p>
                        <p className="text-xs sm:text-sm text-green-700 font-medium truncate">
                          {uploadedFile.name}
                        </p>
                      </div>
                      <button
                        onClick={() => {
                          setUploadedFile(null);
                          setUploadForm({ ...uploadForm, fileName: "" });
                        }}
                        className="p-1 hover:bg-green-100 rounded-lg"
                      >
                        <X size={18} className="text-green-600" />
                      </button>
                    </div>
                  </div>
                )}

                <form
                  onSubmit={handleUploadSubmit}
                  className="space-y-4 sm:space-y-6"
                >
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">
                      Target Role *
                    </label>
                    <input
                      type="text"
                      value={uploadForm.targetRole}
                      onChange={(e) =>
                        setUploadForm({
                          ...uploadForm,
                          targetRole: e.target.value,
                        })
                      }
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 font-medium text-sm sm:text-base"
                      placeholder="e.g., Software Engineer, Product Manager"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">
                      Experience Level *
                    </label>
                    <select
                      value={uploadForm.experienceLevel}
                      onChange={(e) =>
                        setUploadForm({
                          ...uploadForm,
                          experienceLevel: e.target.value,
                        })
                      }
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 font-semibold text-sm sm:text-base"
                      required
                    >
                      {experienceLevelOptions.map((level) => (
                        <option key={level} value={level}>
                          {level}
                        </option>
                      ))}
                    </select>
                  </div>

                  <button
                    type="submit"
                    disabled={!uploadedFile || isProcessing}
                    className="w-full px-4 sm:px-6 py-3 sm:py-4 bg-gradient-to-r from-purple-600 to-violet-600 text-white rounded-xl font-bold hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg text-sm sm:text-base"
                  >
                    {isProcessing ? (
                      <>
                        <RefreshCw size={20} className="animate-spin" />
                        <span className="hidden sm:inline">
                          Processing with AI...
                        </span>
                        <span className="sm:hidden">Processing...</span>
                      </>
                    ) : (
                      <>
                        <Lightning size={20} />
                        <span className="hidden sm:inline">
                          Analyze CV with AI
                        </span>
                        <span className="sm:hidden">Analyze CV</span>
                      </>
                    )}
                  </button>
                </form>
              </div>

              {/* Features List */}
              <div className="bg-white rounded-xl sm:rounded-2xl border-2 border-purple-100 p-4 sm:p-6 lg:p-8 shadow-sm">
                <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <Star size={22} className="text-yellow-600" />
                  What You'll Get
                </h3>
                <div className="space-y-3 sm:space-y-4">
                  {[
                    {
                      color: "purple",
                      title: "Overall & ATS Scores",
                      desc: "Get comprehensive scoring for your CV",
                    },
                    {
                      color: "green",
                      title: "Strengths Identification",
                      desc: "AI identifies your key strengths and achievements",
                    },
                    {
                      color: "orange",
                      title: "Weaknesses Analysis",
                      desc: "Areas for improvement with specific suggestions",
                    },
                    {
                      color: "blue",
                      title: "Keyword Optimization",
                      desc: "Industry-specific keywords to include",
                    },
                    {
                      color: "red",
                      title: "Formatting Recommendations",
                      desc: "Professional formatting and layout suggestions",
                    },
                    {
                      color: "violet",
                      title: "Improvement Roadmap",
                      desc: "Prioritized action items with time estimates",
                    },
                  ].map((item, i) => (
                    <div
                      key={i}
                      className={`flex items-start gap-3 p-3 sm:p-4 bg-${item.color}-50 rounded-xl sm:rounded-2xl border border-${item.color}-100`}
                    >
                      <CheckCircle
                        size={18}
                        className={`text-${item.color}-600 flex-shrink-0 mt-0.5`}
                      />
                      <div>
                        <p className="font-bold text-gray-900 text-sm">
                          {item.title}
                        </p>
                        <p className="text-xs text-gray-600 font-medium">
                          {item.desc}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* CV History View */}
        {activeView === "cv-history" && !loading && (
          <div>
            <div className="mb-6 sm:mb-8">
              <button
                onClick={() => setActiveView("dashboard")}
                className="flex items-center gap-2 text-gray-600 hover:text-purple-600 mb-4 font-bold transition-colors text-sm sm:text-base"
              >
                <ArrowLeft size={20} />
                Back to Dashboard
              </button>
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                <div className="flex-1">
                  <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 mb-2">
                    CV Review History
                  </h2>
                  <p className="text-gray-600 text-sm sm:text-base lg:text-lg">
                    Track all your CV analyses and access detailed feedback.
                  </p>
                </div>
                <button
                  onClick={() => setActiveView("upload")}
                  className="px-6 py-3 sm:py-4 bg-gradient-to-r from-purple-600 to-violet-600 text-white rounded-xl font-bold hover:shadow-xl transition-all flex items-center gap-2 whitespace-nowrap w-fit shadow-lg text-sm sm:text-base"
                >
                  <Plus size={20} />
                  New CV Review
                </button>
              </div>
            </div>

            {/* Search and Filter */}
            <div className="bg-white rounded-xl sm:rounded-2xl border-2 border-purple-100 p-4 sm:p-6 mb-6 shadow-sm">
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                <div className="sm:col-span-2 lg:col-span-1">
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
                      placeholder="Search..."
                    />
                  </div>
                </div>
                <select
                  value={filterScore}
                  onChange={(e) => setFilterScore(e.target.value)}
                  className="px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm font-semibold"
                >
                  <option value="all">All Scores</option>
                  <option value="high">High (80+)</option>
                  <option value="medium">Medium (60-79)</option>
                  <option value="low">Low (0-59)</option>
                </select>
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm font-semibold"
                >
                  <option value="all">All Status</option>
                  <option value="completed">Completed</option>
                  <option value="processing">Processing</option>
                </select>
              </div>
              <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <p className="text-sm text-gray-600 font-medium">
                  Showing{" "}
                  <span className="font-bold text-gray-900">
                    {filteredCVs.length}
                  </span>{" "}
                  of <span className="font-bold">{cvReviews.length}</span>{" "}
                  reviews
                </p>
                {(searchTerm ||
                  filterScore !== "all" ||
                  filterStatus !== "all") && (
                  <button
                    onClick={() => {
                      setSearchTerm("");
                      setFilterScore("all");
                      setFilterStatus("all");
                    }}
                    className="text-sm text-purple-600 font-bold hover:text-purple-700"
                  >
                    Clear Filters
                  </button>
                )}
              </div>
            </div>

            {/* CV Reviews Grid for Mobile, Table for Desktop */}
            <div className="bg-white rounded-xl sm:rounded-2xl border-2 border-purple-100 overflow-hidden shadow-sm">
              {/* Mobile View - Cards */}
              <div className="lg:hidden divide-y divide-gray-100">
                {filteredCVs.length > 0 ? (
                  filteredCVs.map((cv) => (
                    <div
                      key={cv._id || cv.id}
                      className="p-4 hover:bg-purple-50"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1 min-w-0">
                          <h4 className="font-bold text-gray-900 truncate text-sm">
                            {cv.fileName}
                          </h4>
                          <p className="text-xs text-gray-600 mt-1">
                            {cv.metadata?.targetRole || "N/A"}
                          </p>
                        </div>
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-bold ${getStatusColor(
                            cv.status
                          )}`}
                        >
                          {cv.status}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 mb-3">
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-bold ${getScoreColor(
                            cv.analysis?.overallScore || 0
                          )}`}
                        >
                          Score: {cv.analysis?.overallScore || 0}
                        </span>
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-bold ${getScoreColor(
                            cv.analysis?.atsScore || 0
                          )}`}
                        >
                          ATS: {cv.analysis?.atsScore || 0}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-gray-500">
                          {new Date(cv.createdAt).toLocaleDateString()}
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => {
                              setSelectedCV(cv);
                              setActiveView("view-cv");
                              setActiveTab("overview");
                            }}
                            className="p-2 rounded-lg hover:bg-purple-100 text-purple-600"
                          >
                            <Eye size={16} />
                          </button>
                          <button
                            onClick={() => downloadFeedback(cv)}
                            className="p-2 rounded-lg hover:bg-green-100 text-green-600"
                          >
                            <Download size={16} />
                          </button>
                          <button
                            onClick={() => handleDelete(cv)}
                            className="p-2 rounded-lg hover:bg-red-100 text-red-600"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="p-8 text-center">
                    <FileText
                      size={40}
                      className="text-gray-300 mx-auto mb-4"
                    />
                    <p className="font-bold text-gray-400 mb-2">
                      No reviews found
                    </p>
                    <button
                      onClick={() => setActiveView("upload")}
                      className="mt-4 px-6 py-2 bg-gradient-to-r from-purple-600 to-violet-600 text-white rounded-xl font-bold text-sm"
                    >
                      Upload CV
                    </button>
                  </div>
                )}
              </div>

              {/* Desktop View - Table */}
              <div className="hidden lg:block overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gradient-to-r from-purple-50 to-violet-50 border-b-2 border-purple-100">
                    <tr>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase">
                        CV Details
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase">
                        Target Role
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase">
                        Score
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase">
                        ATS Score
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase">
                        Status
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filteredCVs.length > 0 ? (
                      filteredCVs.map((cv) => (
                        <tr
                          key={cv._id || cv.id}
                          className="hover:bg-purple-50"
                        >
                          <td className="px-6 py-4">
                            <p className="font-bold text-gray-900">
                              {cv.fileName}
                            </p>
                            <p className="text-xs text-gray-500">
                              {new Date(cv.createdAt).toLocaleDateString()}
                            </p>
                          </td>
                          <td className="px-6 py-4">
                            <span className="text-sm text-gray-700">
                              {cv.metadata?.targetRole || "N/A"}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <span
                              className={`px-3 py-1 rounded-full text-xs font-bold ${getScoreColor(
                                cv.analysis?.overallScore || 0
                              )}`}
                            >
                              {cv.analysis?.overallScore || 0}/100
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <span
                              className={`px-3 py-1 rounded-full text-xs font-bold ${getScoreColor(
                                cv.analysis?.atsScore || 0
                              )}`}
                            >
                              {cv.analysis?.atsScore || 0}/100
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <span
                              className={`px-3 py-1 rounded-full text-xs font-bold ${getStatusColor(
                                cv.status
                              )}`}
                            >
                              {cv.status}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => {
                                  setSelectedCV(cv);
                                  setActiveView("view-cv");
                                  setActiveTab("overview");
                                }}
                                className="p-2 rounded-xl hover:bg-purple-100 text-purple-600"
                              >
                                <Eye size={18} />
                              </button>
                              <button
                                onClick={() => downloadFeedback(cv)}
                                className="p-2 rounded-xl hover:bg-green-100 text-green-600"
                              >
                                <Download size={18} />
                              </button>
                              <button
                                onClick={() => handleDelete(cv)}
                                className="p-2 rounded-xl hover:bg-red-100 text-red-600"
                              >
                                <Trash2 size={18} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="6" className="px-6 py-12 text-center">
                          <FileText
                            size={48}
                            className="text-gray-300 mx-auto mb-4"
                          />
                          <p className="font-bold text-gray-400 mb-2">
                            No reviews found
                          </p>
                          <button
                            onClick={() => setActiveView("upload")}
                            className="mt-4 px-8 py-3 bg-gradient-to-r from-purple-600 to-violet-600 text-white rounded-xl font-bold"
                          >
                            Upload CV
                          </button>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* View CV Details - Complete Analysis Display */}
        {activeView === "view-cv" && selectedCV && !loading && (
          <div>
            <div className="mb-6 sm:mb-8">
              <button
                onClick={() => {
                  setSelectedCV(null);
                  setActiveView("cv-history");
                }}
                className="flex items-center gap-2 text-gray-600 hover:text-purple-600 mb-4 font-bold transition-colors text-sm sm:text-base"
              >
                <ArrowLeft size={20} />
                Back to CV History
              </button>
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 mb-2 truncate">
                    {selectedCV.fileName}
                  </h2>
                  <div className="flex flex-wrap items-center gap-2 text-sm text-gray-600">
                    <span className="flex items-center gap-1">
                      <Briefcase size={14} />
                      {selectedCV.metadata?.targetRole || "N/A"}
                    </span>
                    <span>•</span>
                    <span>{selectedCV.metadata?.experienceLevel || "N/A"}</span>
                    <span>•</span>
                    <span>
                      {new Date(selectedCV.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => downloadFeedback(selectedCV)}
                  className="px-6 py-3 bg-gradient-to-r from-purple-600 to-violet-600 text-white rounded-xl font-bold hover:shadow-xl transition-all flex items-center gap-2 shadow-lg text-sm sm:text-base w-fit"
                >
                  <Download size={18} />
                  Download Report
                </button>
              </div>
            </div>

            {/* Tab Navigation */}
            <div className="mb-6 overflow-x-auto">
              <div className="flex gap-2 min-w-max pb-2">
                {[
                  { id: "overview", label: "Overview", icon: LayoutDashboard },
                  { id: "strengths", label: "Strengths", icon: ThumbsUp },
                  {
                    id: "weaknesses",
                    label: "Weaknesses",
                    icon: AlertTriangle,
                  },
                  { id: "keywords", label: "Keywords", icon: Tag },
                  { id: "sections", label: "Sections", icon: Layout },
                  { id: "roadmap", label: "Roadmap", icon: TrendingUp },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`tab-button flex items-center gap-2 px-4 py-2 rounded-xl font-semibold text-sm whitespace-nowrap ${
                      activeTab === tab.id
                        ? "active"
                        : "bg-white border-2 border-gray-200 text-gray-700 hover:border-purple-300"
                    }`}
                  >
                    <tab.icon size={16} />
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Overview Tab */}
            {activeTab === "overview" && (
              <div className="space-y-6">
                {/* Score Cards */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-white rounded-xl sm:rounded-2xl border-2 border-purple-100 p-4 sm:p-6 text-center">
                    <CircularScore
                      score={selectedCV.analysis?.overallScore || 0}
                      label="Overall Score"
                      size={100}
                    />
                  </div>
                  <div className="bg-white rounded-xl sm:rounded-2xl border-2 border-purple-100 p-4 sm:p-6 text-center">
                    <CircularScore
                      score={selectedCV.analysis?.atsScore || 0}
                      label="ATS Score"
                      size={100}
                    />
                  </div>
                  <div className="bg-white rounded-xl sm:rounded-2xl border-2 border-purple-100 p-4 sm:p-6 text-center">
                    <CircularScore
                      score={selectedCV.analysis?.formatting?.score || 0}
                      label="Formatting"
                      size={100}
                    />
                  </div>
                  <div className="bg-white rounded-xl sm:rounded-2xl border-2 border-purple-100 p-4 sm:p-6 text-center">
                    <CircularScore
                      score={
                        selectedCV.analysis?.industrySpecific?.relevanceScore ||
                        0
                      }
                      label="Industry Fit"
                      size={100}
                    />
                  </div>
                </div>

                {/* Summary */}
                <div className="bg-white rounded-xl sm:rounded-2xl border-2 border-purple-100 p-4 sm:p-6">
                  <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <FileText size={20} className="text-purple-600" />
                    Summary
                  </h3>
                  <p className="text-gray-700 mb-4 leading-relaxed text-sm sm:text-base">
                    {selectedCV.analysis?.summary?.brief ||
                      "No summary available"}
                  </p>
                  <div className="flex flex-wrap items-center gap-2 sm:gap-4 text-xs sm:text-sm text-gray-600">
                    <span className="flex items-center gap-1 bg-purple-50 px-3 py-1 rounded-full">
                      <Clock size={14} />
                      Est. Time:{" "}
                      {selectedCV.analysis?.summary?.estimatedImprovementTime ||
                        "N/A"}
                    </span>
                    <span className="flex items-center gap-1 bg-blue-50 px-3 py-1 rounded-full">
                      <Zap size={14} />
                      AI: {selectedCV.metadata?.aiModel || "N/A"}
                    </span>
                  </div>
                </div>

                {/* Top 3 Strengths & Improvements */}
                <div className="grid sm:grid-cols-2 gap-4 sm:gap-6">
                  <div className="bg-white rounded-xl sm:rounded-2xl border-2 border-green-100 p-4 sm:p-6">
                    <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                      <ThumbsUp size={20} className="text-green-600" />
                      Top 3 Strengths
                    </h3>
                    <div className="space-y-3">
                      {(
                        selectedCV.analysis?.summary?.topThreeStrengths || []
                      ).map((s, i) => (
                        <div
                          key={i}
                          className="flex items-start gap-3 p-3 bg-green-50 rounded-xl"
                        >
                          <span className="w-6 h-6 bg-green-500 text-white rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">
                            {i + 1}
                          </span>
                          <p className="text-sm text-gray-700">{s}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-white rounded-xl sm:rounded-2xl border-2 border-orange-100 p-4 sm:p-6">
                    <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                      <AlertTriangle size={20} className="text-orange-600" />
                      Top 3 Improvements
                    </h3>
                    <div className="space-y-3">
                      {(
                        selectedCV.analysis?.summary?.topThreeImprovements || []
                      ).map((s, i) => (
                        <div
                          key={i}
                          className="flex items-start gap-3 p-3 bg-orange-50 rounded-xl"
                        >
                          <span className="w-6 h-6 bg-orange-500 text-white rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">
                            {i + 1}
                          </span>
                          <p className="text-sm text-gray-700">{s}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Metadata */}
                <div className="bg-white rounded-xl sm:rounded-2xl border-2 border-gray-100 p-4 sm:p-6">
                  <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <Database size={20} className="text-gray-600" />
                    Analysis Metadata
                  </h3>
                  <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="p-3 bg-gray-50 rounded-xl">
                      <p className="text-xs text-gray-500 mb-1">File Size</p>
                      <p className="font-semibold text-gray-900 text-sm">
                        {(selectedCV.fileSize / 1024).toFixed(2)} KB
                      </p>
                    </div>
                    <div className="p-3 bg-gray-50 rounded-xl">
                      <p className="text-xs text-gray-500 mb-1">
                        Processing Time
                      </p>
                      <p className="font-semibold text-gray-900 text-sm">
                        {(
                          (selectedCV.metadata?.processingTime || 0) / 1000
                        ).toFixed(1)}
                        s
                      </p>
                    </div>
                    <div className="p-3 bg-gray-50 rounded-xl">
                      <p className="text-xs text-gray-500 mb-1">Language</p>
                      <p className="font-semibold text-gray-900 text-sm">
                        {selectedCV.metadata?.language || "N/A"}
                      </p>
                    </div>
                    <div className="p-3 bg-gray-50 rounded-xl">
                      <p className="text-xs text-gray-500 mb-1">Version</p>
                      <p className="font-semibold text-gray-900 text-sm">
                        v{selectedCV.version || 1}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Strengths Tab */}
            {activeTab === "strengths" && (
              <div className="space-y-4">
                <div className="bg-white rounded-xl sm:rounded-2xl border-2 border-green-100 p-4 sm:p-6">
                  <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <ThumbsUp size={20} className="text-green-600" />
                    All Strengths ({selectedCV.analysis?.strengths?.length || 0}
                    )
                  </h3>
                  <div className="space-y-3">
                    {(selectedCV.analysis?.strengths || []).map(
                      (strength, i) => (
                        <div
                          key={strength._id || i}
                          className="p-4 bg-green-50 rounded-xl border border-green-100"
                        >
                          <div className="flex flex-wrap items-center gap-2 mb-2">
                            <span className="px-2 py-1 bg-green-100 text-green-700 rounded-lg text-xs font-bold">
                              {strength.category}
                            </span>
                            <span
                              className={`px-2 py-1 rounded-lg text-xs font-bold ${getImpactColor(
                                strength.impact
                              )}`}
                            >
                              {strength.impact} Impact
                            </span>
                          </div>
                          <p className="text-gray-700 text-sm sm:text-base">
                            {strength.point}
                          </p>
                        </div>
                      )
                    )}
                    {(!selectedCV.analysis?.strengths ||
                      selectedCV.analysis.strengths.length === 0) && (
                      <p className="text-gray-500 text-center py-8">
                        No strengths data available
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Weaknesses Tab */}
            {activeTab === "weaknesses" && (
              <div className="space-y-4">
                <div className="bg-white rounded-xl sm:rounded-2xl border-2 border-red-100 p-4 sm:p-6">
                  <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <AlertTriangle size={20} className="text-red-600" />
                    Areas for Improvement (
                    {selectedCV.analysis?.weaknesses?.length || 0})
                  </h3>
                  <div className="space-y-4">
                    {(selectedCV.analysis?.weaknesses || []).map(
                      (weakness, i) => (
                        <div
                          key={weakness._id || i}
                          className={`p-4 rounded-xl border-2 ${getSeverityColor(
                            weakness.severity
                          )}`}
                        >
                          <div className="flex flex-wrap items-center gap-2 mb-3">
                            <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded-lg text-xs font-bold">
                              {weakness.category}
                            </span>
                            <span
                              className={`px-2 py-1 rounded-lg text-xs font-bold ${
                                weakness.severity === "Critical"
                                  ? "bg-red-100 text-red-700"
                                  : weakness.severity === "Major"
                                  ? "bg-orange-100 text-orange-700"
                                  : "bg-yellow-100 text-yellow-700"
                              }`}
                            >
                              {weakness.severity}
                            </span>
                          </div>
                          <p className="text-gray-900 font-medium mb-3 text-sm sm:text-base">
                            {weakness.issue}
                          </p>
                          <div className="p-3 bg-blue-50 rounded-lg border border-blue-100">
                            <p className="text-xs font-bold text-blue-700 mb-1">
                              💡 Suggestion:
                            </p>
                            <p className="text-sm text-blue-800">
                              {weakness.suggestion}
                            </p>
                          </div>
                        </div>
                      )
                    )}
                    {(!selectedCV.analysis?.weaknesses ||
                      selectedCV.analysis.weaknesses.length === 0) && (
                      <p className="text-gray-500 text-center py-8">
                        No weaknesses data available
                      </p>
                    )}
                  </div>
                </div>

                {/* Formatting Issues */}
                <div className="bg-white rounded-xl sm:rounded-2xl border-2 border-blue-100 p-4 sm:p-6">
                  <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <Layout size={20} className="text-blue-600" />
                    Formatting Issues & Recommendations
                  </h3>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <h4 className="font-semibold text-gray-700 mb-3 text-sm">
                        Issues Found:
                      </h4>
                      <div className="space-y-2">
                        {(selectedCV.analysis?.formatting?.issues || []).map(
                          (issue, i) => (
                            <div
                              key={i}
                              className="flex items-start gap-2 p-2 bg-red-50 rounded-lg"
                            >
                              <X
                                size={14}
                                className="text-red-500 mt-0.5 flex-shrink-0"
                              />
                              <p className="text-sm text-gray-700">{issue}</p>
                            </div>
                          )
                        )}
                      </div>
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-700 mb-3 text-sm">
                        Recommendations:
                      </h4>
                      <div className="space-y-2">
                        {(
                          selectedCV.analysis?.formatting?.recommendations || []
                        ).map((rec, i) => (
                          <div
                            key={i}
                            className="flex items-start gap-2 p-2 bg-green-50 rounded-lg"
                          >
                            <CheckCircle
                              size={14}
                              className="text-green-500 mt-0.5 flex-shrink-0"
                            />
                            <p className="text-sm text-gray-700">{rec}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Keywords Tab */}
            {activeTab === "keywords" && (
              <div className="space-y-4">
                {/* Keywords Found */}
                <div className="bg-white rounded-xl sm:rounded-2xl border-2 border-green-100 p-4 sm:p-6">
                  <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <CheckCircle size={20} className="text-green-600" />
                    Keywords Found
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {(selectedCV.analysis?.keywords?.found || []).map(
                      (kw, i) => (
                        <span
                          key={i}
                          className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-medium"
                        >
                          {kw}
                        </span>
                      )
                    )}
                    {(!selectedCV.analysis?.keywords?.found ||
                      selectedCV.analysis.keywords.found.length === 0) && (
                      <p className="text-gray-500">No keywords found</p>
                    )}
                  </div>
                </div>

                {/* Missing Keywords */}
                <div className="bg-white rounded-xl sm:rounded-2xl border-2 border-red-100 p-4 sm:p-6">
                  <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <X size={20} className="text-red-600" />
                    Missing Keywords (Add These!)
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {(selectedCV.analysis?.keywords?.missing || []).map(
                      (kw, i) => (
                        <span
                          key={i}
                          className="px-3 py-1 bg-red-100 text-red-700 rounded-full text-sm font-medium"
                        >
                          + {kw}
                        </span>
                      )
                    )}
                  </div>
                </div>

                {/* Industry Relevant */}
                <div className="bg-white rounded-xl sm:rounded-2xl border-2 border-purple-100 p-4 sm:p-6">
                  <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <Briefcase size={20} className="text-purple-600" />
                    Industry Relevant Keywords
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {(
                      selectedCV.analysis?.keywords?.industryRelevant || []
                    ).map((kw, i) => (
                      <span
                        key={i}
                        className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm font-medium"
                      >
                        {kw}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Keyword Suggestions */}
                <div className="bg-white rounded-xl sm:rounded-2xl border-2 border-blue-100 p-4 sm:p-6">
                  <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <Sparkles size={20} className="text-blue-600" />
                    Keyword Optimization Tips
                  </h3>
                  <div className="space-y-2">
                    {(selectedCV.analysis?.keywords?.suggestions || []).map(
                      (s, i) => (
                        <div
                          key={i}
                          className="flex items-start gap-2 p-3 bg-blue-50 rounded-xl"
                        >
                          <Zap
                            size={16}
                            className="text-blue-500 mt-0.5 flex-shrink-0"
                          />
                          <p className="text-sm text-gray-700">{s}</p>
                        </div>
                      )
                    )}
                  </div>
                </div>

                {/* Competitor Keywords */}
                <div className="bg-white rounded-xl sm:rounded-2xl border-2 border-orange-100 p-4 sm:p-6">
                  <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <Target size={20} className="text-orange-600" />
                    Competitor Keywords to Consider
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {(
                      selectedCV.analysis?.industrySpecific
                        ?.competitorsKeywords || []
                    ).map((kw, i) => (
                      <span
                        key={i}
                        className="px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-sm font-medium"
                      >
                        {kw}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Sections Tab */}
            {activeTab === "sections" && (
              <div className="space-y-4">
                {/* Present Sections */}
                <div className="bg-white rounded-xl sm:rounded-2xl border-2 border-green-100 p-4 sm:p-6">
                  <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <CheckCircle size={20} className="text-green-600" />
                    Sections Present
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {(selectedCV.analysis?.sections?.present || []).map(
                      (s, i) => (
                        <span
                          key={i}
                          className="px-3 py-2 bg-green-100 text-green-700 rounded-xl text-sm font-medium flex items-center gap-2"
                        >
                          <CheckCircle size={14} />
                          {s}
                        </span>
                      )
                    )}
                  </div>
                </div>

                {/* Missing Sections */}
                <div className="bg-white rounded-xl sm:rounded-2xl border-2 border-red-100 p-4 sm:p-6">
                  <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <AlertCircle size={20} className="text-red-600" />
                    Missing Sections (Recommended to Add)
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {(selectedCV.analysis?.sections?.missing || []).map(
                      (s, i) => (
                        <span
                          key={i}
                          className="px-3 py-2 bg-red-100 text-red-700 rounded-xl text-sm font-medium flex items-center gap-2"
                        >
                          <Plus size={14} />
                          {s}
                        </span>
                      )
                    )}
                  </div>
                </div>

                {/* Recommended Order */}
                <div className="bg-white rounded-xl sm:rounded-2xl border-2 border-blue-100 p-4 sm:p-6">
                  <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <List size={20} className="text-blue-600" />
                    Recommended Section Order
                  </h3>
                  <div className="space-y-2">
                    {(selectedCV.analysis?.sections?.order || []).map(
                      (s, i) => (
                        <div
                          key={i}
                          className="flex items-center gap-3 p-3 bg-blue-50 rounded-xl"
                        >
                          <span className="w-8 h-8 bg-blue-500 text-white rounded-full flex items-center justify-center text-sm font-bold">
                            {i + 1}
                          </span>
                          <p className="font-medium text-gray-700">{s}</p>
                        </div>
                      )
                    )}
                  </div>
                </div>

                {/* Section Recommendations */}
                <div className="bg-white rounded-xl sm:rounded-2xl border-2 border-purple-100 p-4 sm:p-6">
                  <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <Sparkles size={20} className="text-purple-600" />
                    Section Recommendations
                  </h3>
                  <div className="space-y-2">
                    {(selectedCV.analysis?.sections?.recommendations || []).map(
                      (r, i) => (
                        <div
                          key={i}
                          className="flex items-start gap-2 p-3 bg-purple-50 rounded-xl"
                        >
                          <ChevronRight
                            size={16}
                            className="text-purple-500 mt-0.5 flex-shrink-0"
                          />
                          <p className="text-sm text-gray-700">{r}</p>
                        </div>
                      )
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Roadmap Tab */}
            {activeTab === "roadmap" && (
              <div className="space-y-4">
                <div className="bg-white rounded-xl sm:rounded-2xl border-2 border-purple-100 p-4 sm:p-6">
                  <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <TrendingUp size={20} className="text-purple-600" />
                    Improvement Roadmap
                  </h3>
                  <div className="space-y-4">
                    {(selectedCV.analysis?.improvementRoadmap || []).map(
                      (item, i) => (
                        <div
                          key={item._id || i}
                          className={`p-4 rounded-xl border-2 ${getPriorityColor(
                            item.priority
                          )}`}
                        >
                          <div className="flex flex-wrap items-center gap-2 mb-3">
                            <span
                              className={`px-3 py-1 rounded-lg text-xs font-bold ${
                                item.priority === "Immediate"
                                  ? "bg-red-500 text-white"
                                  : item.priority === "Short-term"
                                  ? "bg-orange-500 text-white"
                                  : "bg-blue-500 text-white"
                              }`}
                            >
                              {item.priority}
                            </span>
                            <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-lg text-xs font-bold flex items-center gap-1">
                              <Clock size={12} />
                              {item.timeRequired}
                            </span>
                          </div>
                          <h4 className="font-bold text-gray-900 mb-2 text-sm sm:text-base">
                            {item.action}
                          </h4>
                          <div className="p-3 bg-white/50 rounded-lg">
                            <p className="text-xs font-bold text-gray-600 mb-1">
                              Expected Impact:
                            </p>
                            <p className="text-sm text-gray-700">
                              {item.expectedImpact}
                            </p>
                          </div>
                        </div>
                      )
                    )}
                    {(!selectedCV.analysis?.improvementRoadmap ||
                      selectedCV.analysis.improvementRoadmap.length === 0) && (
                      <p className="text-gray-500 text-center py-8">
                        No roadmap data available
                      </p>
                    )}
                  </div>
                </div>

                {/* Industry Specific */}
                <div className="bg-white rounded-xl sm:rounded-2xl border-2 border-orange-100 p-4 sm:p-6">
                  <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <Globe size={20} className="text-orange-600" />
                    Industry-Specific Recommendations
                  </h3>
                  <div className="mb-4 flex items-center gap-2">
                    <span className="px-3 py-1 bg-orange-100 text-orange-700 rounded-lg text-sm font-bold">
                      {selectedCV.analysis?.industrySpecific?.industry || "N/A"}
                    </span>
                  </div>
                  <div className="space-y-2">
                    {(
                      selectedCV.analysis?.industrySpecific?.recommendations ||
                      []
                    ).map((r, i) => (
                      <div
                        key={i}
                        className="flex items-start gap-2 p-3 bg-orange-50 rounded-xl"
                      >
                        <Target
                          size={16}
                          className="text-orange-500 mt-0.5 flex-shrink-0"
                        />
                        <p className="text-sm text-gray-700">{r}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Analytics View */}
        {activeView === "analytics" && !loading && (
          <div>
            <div className="mb-6 sm:mb-8">
              <button
                onClick={() => setActiveView("dashboard")}
                className="flex items-center gap-2 text-gray-600 hover:text-purple-600 mb-4 font-bold transition-colors text-sm sm:text-base"
              >
                <ArrowLeft size={20} />
                Back to Dashboard
              </button>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 mb-2">
                Analytics & Insights
              </h2>
              <p className="text-gray-600 text-sm sm:text-base lg:text-lg">
                Comprehensive analytics from all CV reviews.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 gap-4 sm:gap-6 mb-6 sm:mb-8">
              <div className="bg-white rounded-xl sm:rounded-2xl border-2 border-purple-100 p-4 sm:p-6 shadow-sm">
                <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <PieChart size={20} className="text-purple-600" />
                  Score Distribution
                </h3>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600 font-medium flex items-center gap-2">
                      <span className="w-3 h-3 bg-green-500 rounded-full"></span>
                      Excellent (80-100)
                    </span>
                    <span className="font-bold text-gray-900">
                      {
                        cvReviews.filter(
                          (cv) => (cv.analysis?.overallScore || 0) >= 80
                        ).length
                      }
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600 font-medium flex items-center gap-2">
                      <span className="w-3 h-3 bg-yellow-500 rounded-full"></span>
                      Good (60-79)
                    </span>
                    <span className="font-bold text-gray-900">
                      {
                        cvReviews.filter((cv) => {
                          const score = cv.analysis?.overallScore || 0;
                          return score >= 60 && score < 80;
                        }).length
                      }
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600 font-medium flex items-center gap-2">
                      <span className="w-3 h-3 bg-red-500 rounded-full"></span>
                      Needs Work (0-59)
                    </span>
                    <span className="font-bold text-gray-900">
                      {
                        cvReviews.filter(
                          (cv) => (cv.analysis?.overallScore || 0) < 60
                        ).length
                      }
                    </span>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl sm:rounded-2xl border-2 border-purple-100 p-4 sm:p-6 shadow-sm">
                <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <BarChart size={20} className="text-green-600" />
                  Experience Distribution
                </h3>
                <div className="space-y-3">
                  {experienceLevelOptions.map((level) => {
                    const count = cvReviews.filter(
                      (cv) => cv.metadata?.experienceLevel === level
                    ).length;
                    if (count === 0) return null;
                    return (
                      <div
                        key={level}
                        className="flex justify-between items-center"
                      >
                        <span className="text-sm text-gray-600 font-medium">
                          {level}
                        </span>
                        <span className="font-bold text-gray-900">{count}</span>
                      </div>
                    );
                  })}
                  {cvReviews.length === 0 && (
                    <p className="text-gray-500 text-sm">No data available</p>
                  )}
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl sm:rounded-2xl border-2 border-purple-100 p-4 sm:p-6 shadow-sm">
              <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                <LineChart size={20} className="text-violet-600" />
                Performance Overview
              </h3>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                <div className="text-center p-4 sm:p-6 bg-purple-50 rounded-xl sm:rounded-2xl border border-purple-100">
                  <p className="text-2xl sm:text-3xl font-bold gradient-text mb-2">
                    {cvReviews.length > 0
                      ? Math.round(
                          cvReviews.reduce(
                            (acc, cv) => acc + (cv.analysis?.overallScore || 0),
                            0
                          ) / cvReviews.length
                        )
                      : 0}
                  </p>
                  <p className="text-xs sm:text-sm text-gray-600 font-medium">
                    Avg Score
                  </p>
                </div>
                <div className="text-center p-4 sm:p-6 bg-green-50 rounded-xl sm:rounded-2xl border border-green-100">
                  <p className="text-2xl sm:text-3xl font-bold text-green-600 mb-2">
                    {cvReviews.length > 0
                      ? Math.round(
                          cvReviews.reduce(
                            (acc, cv) => acc + (cv.analysis?.atsScore || 0),
                            0
                          ) / cvReviews.length
                        )
                      : 0}
                  </p>
                  <p className="text-xs sm:text-sm text-gray-600 font-medium">
                    Avg ATS
                  </p>
                </div>
                <div className="text-center p-4 sm:p-6 bg-blue-50 rounded-xl sm:rounded-2xl border border-blue-100">
                  <p className="text-2xl sm:text-3xl font-bold text-blue-600 mb-2">
                    {
                      cvReviews.filter(
                        (cv) => (cv.analysis?.overallScore || 0) >= 80
                      ).length
                    }
                  </p>
                  <p className="text-xs sm:text-sm text-gray-600 font-medium">
                    High Scores
                  </p>
                </div>
                <div className="text-center p-4 sm:p-6 bg-orange-50 rounded-xl sm:rounded-2xl border border-orange-100">
                  <p className="text-2xl sm:text-3xl font-bold text-orange-600 mb-2">
                    {cvReviews.length}
                  </p>
                  <p className="text-xs sm:text-sm text-gray-600 font-medium">
                    Total Reviews
                  </p>
                </div>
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
              Delete CV Review?
            </h3>
            <p className="text-gray-600 text-center mb-8 font-medium">
              Are you sure you want to delete the review for{" "}
              <span className="font-bold">{selectedCV?.fileName}</span>? This
              action cannot be undone.
            </p>

            <div className="flex gap-4">
              <button
                onClick={() => {
                  setShowDeleteModal(false);
                  setSelectedCV(null);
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
  );
}
