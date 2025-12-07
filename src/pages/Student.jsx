// StudentDashboard.jsx - Professional Dashboard with Complete Backend Integration
import React, { useState, useRef, useEffect, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import {
  User,
  Camera,
  Mail,
  CheckCircle,
  Edit2,
  Save,
  X,
  Eye,
  EyeOff,
  Award,
  Briefcase,
  GraduationCap,
  Heart,
  Link as LinkIcon,
  Linkedin,
  Globe,
  Shield,
  Lock,
  AlertCircle,
  Plus,
  Trash2,
  ArrowLeft,
  FileText,
  Target,
  TrendingUp,
  Settings,
  Bell,
  ChevronRight,
  Upload,
  RotateCcw,
  LayoutDashboard,
  Sparkles,
  Home,
  LogOut,
  BookOpen,
  School,
  Loader2,
  MessageSquare,
} from "lucide-react";

// API Configuration
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

// Axios instance configured for cookie-based auth
const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

export default function StudentDashboard() {
  const navigate = useNavigate();
  const [activeView, setActiveView] = useState("profile-overview");
  const [isEditing, setIsEditing] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [showCropModal, setShowCropModal] = useState(false);
  const [tempImage, setTempImage] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const fileInputRef = useRef(null);

  const [studentData, setStudentData] = useState({
    _id: null,
    name: "",
    email: "",
    role: "student",
    profile: {
      photo: { url: null, public_id: null },
      university: { name: "", email: "", isVerified: false },
      yearOfStudy: "",
      major: "",
      minor: "",
      gpa: null,
      careerInterests: {
        industries: [],
        roles: [],
        aspirations: "",
        preferredLocations: [],
        jobType: [],
      },
      personalInterests: {
        hobbies: [],
        clubs: [],
        activities: [],
        achievements: [],
      },
      skills: {
        technical: [],
        soft: [],
        languages: [],
        certifications: [],
      },
      experience: [],
      education: [],
      socialLinks: {
        linkedin: "",
        github: "",
        portfolio: "",
        twitter: "",
        other: [],
      },
      bio: "",
      visibility: "public",
      completionPercentage: 0,
    },
    isEmailVerified: false,
    isActive: true,
    profileCompleted: false,
    statistics: {
      totalPosts: 0,
      totalThreads: 0,
      reputation: 0,
      connectionsCount: 0,
    },
    notificationPreferences: {
      email: {
        messages: true,
        mentions: true,
        replies: true,
        jobAlerts: true,
        profileViews: true,
      },
      push: {
        messages: true,
        mentions: true,
        replies: true,
        jobAlerts: true,
        profileViews: true,
      },
    },
  });

  const [editData, setEditData] = useState(null);
  const [newSkill, setNewSkill] = useState("");
  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  // New state for additional features
  const [universityEmail, setUniversityEmail] = useState("");
  const [wizardData, setWizardData] = useState(null);

  // Fetch user data on mount
  useEffect(() => {
    fetchUserData();
  }, []);

  // Initialize edit data when studentData loads
  useEffect(() => {
    if (studentData._id) {
      setEditData(JSON.parse(JSON.stringify(studentData)));
    }
  }, [studentData]);

  // Auto-dismiss notifications
  useEffect(() => {
    if (success) {
      const timer = setTimeout(() => setSuccess(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [success]);

  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => setError(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [error]);

  // Fetch wizard data when viewing profile completion
  useEffect(() => {
    if (activeView === "profile-completion") {
      fetchWizardData();
    }
  }, [activeView]);

  const fetchUserData = useCallback(
    async (showRefreshIndicator = false) => {
      try {
        if (showRefreshIndicator) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }
        setError(null);

        const response = await api.get("/auth/me");

        if (response.data.success) {
          const userData = response.data.data;

          // Ensure profile structure exists
          if (!userData.profile) {
            userData.profile = {
              photo: { url: null, public_id: null },
              university: { name: "", email: "", isVerified: false },
              yearOfStudy: "",
              major: "",
              minor: "",
              careerInterests: {
                industries: [],
                roles: [],
                aspirations: "",
                preferredLocations: [],
                jobType: [],
              },
              skills: {
                technical: [],
                soft: [],
                languages: [],
                certifications: [],
              },
              socialLinks: {
                linkedin: "",
                github: "",
                portfolio: "",
                twitter: "",
                other: [],
              },
              bio: "",
              visibility: "public",
              completionPercentage: 0,
            };
          }

          if (!userData.statistics) {
            userData.statistics = {
              totalPosts: 0,
              totalThreads: 0,
              reputation: 0,
              connectionsCount: 0,
            };
          }

          setStudentData(userData);

          if (showRefreshIndicator) {
            setSuccess("Profile data refreshed successfully!");
          }
        }
      } catch (err) {
        console.error("Error fetching user data:", err);
        const errorMsg =
          err.response?.data?.message || "Please login to access your profile";
        setError(errorMsg);

        if (err.response?.status === 401 || err.response?.status === 403) {
          setTimeout(() => {
            navigate("/");
          }, 3000);
        }
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [navigate]
  );

  const fetchWizardData = async () => {
    try {
      const response = await api.get("/profile/wizard");
      if (response.data.success) {
        setWizardData(response.data.data);
      }
    } catch (err) {
      console.error("Error fetching wizard data:", err);
    }
  };

  const profileCompletion = useCallback(() => {
    let completed = 0;
    let total = 0;

    // Basic information
    if (studentData.name) completed++;
    total++;
    if (studentData.email) completed++;
    total++;

    // Academic details
    if (studentData.profile?.university?.name) completed++;
    total++;
    if (studentData.profile?.major) completed++;
    total++;
    if (studentData.profile?.yearOfStudy) completed++;
    total++;

    // Skills & Bio
    if (studentData.profile?.skills?.technical?.length > 0) completed++;
    total++;
    if (studentData.profile?.bio) completed++;
    total++;

    // Profile photo
    if (studentData.profile?.photo?.url) completed++;
    total++;

    // Social links
    if (
      studentData.profile?.socialLinks?.linkedin ||
      studentData.profile?.socialLinks?.portfolio ||
      studentData.profile?.socialLinks?.github
    ) {
      completed++;
    }
    total++;

    return Math.round((completed / total) * 100);
  }, [studentData]);

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file && file.size <= 5 * 1024 * 1024) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setTempImage(e.target.result);
        setShowCropModal(true);
      };
      reader.readAsDataURL(file);
    } else {
      setError("Please upload an image under 5MB");
    }
  };

  const handleSaveImage = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await api.put("/auth/avatar", { avatar: tempImage });

      if (response.data.success) {
        setSuccess("Profile photo updated successfully");
        setShowCropModal(false);
        setTempImage(null);
        await fetchUserData(); // ✅ Refresh immediately
      }
    } catch (err) {
      console.error("Avatar update error:", err);
      setError(err.response?.data?.message || "Failed to update profile photo");
    } finally {
      setLoading(false);
    }
  };

  const handleAddSkill = () => {
    if (newSkill.trim()) {
      const currentSkills = editData.profile.skills.technical || [];
      const updatedSkills = [
        ...currentSkills,
        {
          name: newSkill.trim(),
          proficiency: "Intermediate",
        },
      ];

      setEditData({
        ...editData,
        profile: {
          ...editData.profile,
          skills: {
            ...editData.profile.skills,
            technical: updatedSkills,
          },
        },
      });
      setNewSkill("");
    }
  };

  const handleRemoveSkill = (skillName) => {
    const updatedSkills = editData.profile.skills.technical.filter(
      (s) => s.name !== skillName
    );
    setEditData({
      ...editData,
      profile: {
        ...editData.profile,
        skills: {
          ...editData.profile.skills,
          technical: updatedSkills,
        },
      },
    });
  };

  const handleSaveProfile = async () => {
    try {
      setLoading(true);
      setError(null);

      // ✅ NEW: Use comprehensive profile update endpoint
      const profileUpdateData = {
        name: editData.name,
        email: editData.email,
        profile: {
          university: {
            name: editData.profile.university.name,
            email: editData.profile.university.email,
            isVerified: editData.profile.university.isVerified,
          },
          yearOfStudy: editData.profile.yearOfStudy,
          major: editData.profile.major,
          minor: editData.profile.minor,
          bio: editData.profile.bio,
          careerInterests: {
            aspirations: editData.profile.careerInterests.aspirations,
            industries: editData.profile.careerInterests.industries || [],
            roles: editData.profile.careerInterests.roles || [],
            preferredLocations:
              editData.profile.careerInterests.preferredLocations || [],
            jobType: editData.profile.careerInterests.jobType || [],
          },
          skills: {
            technical: editData.profile.skills.technical || [],
            soft: editData.profile.skills.soft || [],
            languages: editData.profile.skills.languages || [],
            certifications: editData.profile.skills.certifications || [],
          },
          socialLinks: {
            linkedin: editData.profile.socialLinks.linkedin,
            github: editData.profile.socialLinks.github,
            portfolio: editData.profile.socialLinks.portfolio,
            twitter: editData.profile.socialLinks.twitter,
            other: editData.profile.socialLinks.other || [],
          },
          visibility: editData.profile.visibility,
        },
      };

      const response = await api.put("/auth/profile", profileUpdateData);

      if (response.data.success) {
        setSuccess("Profile updated successfully");
        await fetchUserData(); // ✅ Refresh with full data
        setIsEditing(false);
      }
    } catch (err) {
      console.error("Profile update error:", err);
      setError(err.response?.data?.message || "Failed to update profile");
    } finally {
      setLoading(false);
    }
  };

  const handleCancelEdit = () => {
    setEditData(JSON.parse(JSON.stringify(studentData)));
    setIsEditing(false);
  };

  const handlePasswordChange = (e) => {
    setPasswordData({
      ...passwordData,
      [e.target.name]: e.target.value,
    });
  };

  const handleUpdatePassword = async () => {
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setError("New passwords do not match");
      return;
    }
    if (passwordData.newPassword.length < 6) {
      setError("Password must be at least 6 characters long");
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const response = await api.put("/auth/updatepassword", {
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword,
      });

      if (response.data.success) {
        setSuccess("Password updated successfully");
        setShowPasswordModal(false);
        setPasswordData({
          currentPassword: "",
          newPassword: "",
          confirmPassword: "",
        });
      }
    } catch (err) {
      console.error("Password update error:", err);
      setError(err.response?.data?.message || "Failed to update password");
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
      localStorage.removeItem("authToken");
      localStorage.removeItem("user");
      navigate("/auth");
    }
  };

  const handleSendUniversityVerification = async () => {
    try {
      setLoading(true);
      const response = await api.post("/profile/verify-university", {
        universityEmail,
      });
      if (response.data.success) {
        setSuccess("Verification email sent to " + universityEmail);
        setUniversityEmail("");
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to send verification email"
      );
    } finally {
      setLoading(false);
    }
  };

  const stats = [
    {
      icon: TrendingUp,
      label: "Profile Completion",
      value: `${profileCompletion()}%`,
      color: "from-purple-500 to-purple-600",
    },
    {
      icon: FileText,
      label: "Total Posts",
      value: studentData.statistics?.totalPosts || 0,
      color: "from-[#00568C] to-[#0774B8]",
    },
    {
      icon: Target,
      label: "Total Threads",
      value: studentData.statistics?.totalThreads || 0,
      color: "from-[#BF93E0] to-[#E0B7FF]",
    },
    {
      icon: Award,
      label: "Verification",
      value: studentData.profile?.university?.isVerified
        ? "Verified"
        : "Pending",
      color: studentData.profile?.university?.isVerified
        ? "from-[#B2D2E0] to-[#7CBDD8]"
        : "from-yellow-500 to-yellow-600",
    },
  ];

  if (loading && !studentData._id) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-violet-50 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-gray-600 font-semibold animate-pulse">
            Loading your profile...
          </p>
        </div>
      </div>
    );
  }

  if (error && !studentData._id) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-violet-50 flex items-center justify-center p-4">
        <div className="text-center max-w-md bg-white rounded-2xl shadow-xl p-8 border-2 border-red-100">
          <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4 animate-bounce">
            <AlertCircle size={40} className="text-red-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Authentication Required
          </h2>
          <p className="text-gray-600 mb-6 font-medium">{error}</p>
          <button
            onClick={() => navigate("/login")}
            className="px-6 py-3 bg-gradient-to-r from-purple-600 to-violet-600 text-white rounded-xl font-bold hover:shadow-xl transition-all shadow-lg"
          >
            Go to Login
          </button>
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
        
        .card-hover {
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }
        
        .card-hover:hover {
          transform: translateY(-4px);
          box-shadow: 0 20px 40px rgba(124, 58, 237, 0.15);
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

        .progress-ring {
          transform: rotate(-90deg);
        }

        .progress-ring-circle {
          transition: stroke-dashoffset 0.5s ease;
        }

        .skeleton {
          background: linear-gradient(90deg, #f3f4f6 25%, #e5e7eb 50%, #f3f4f6 75%);
          background-size: 200% 100%;
          animation: shimmer 1.5s infinite;
        }

        @keyframes shimmer {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }

        @keyframes fade-in {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .animate-fade-in {
          animation: fade-in 0.3s ease-out;
        }
      `}</style>

      {/* Success/Error Messages */}
      {success && (
        <div className="fixed top-4 right-4 z-50 bg-green-500 text-white px-6 py-3 rounded-xl shadow-lg flex items-center gap-2 animate-fade-in animate-bounce">
          <CheckCircle size={20} className="flex-shrink-0" />
          <span className="font-semibold">{success}</span>
          <button
            onClick={() => setSuccess(null)}
            className="ml-2 hover:bg-green-600 p-1 rounded transition-colors"
          >
            <X size={16} />
          </button>
        </div>
      )}
      {error && (
        <div className="fixed top-4 right-4 z-50 bg-red-500 text-white px-6 py-3 rounded-xl shadow-lg flex items-center gap-2 animate-fade-in">
          <AlertCircle size={20} className="flex-shrink-0" />
          <span className="font-semibold">{error}</span>
          <button
            onClick={() => setError(null)}
            className="ml-2 hover:bg-red-600 p-1 rounded transition-colors"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Sidebar */}
      <div className="fixed left-0 top-0 h-full w-64 bg-white border-r border-gray-200 z-40 shadow-lg flex flex-col">
        {/* TOP LOGO SECTION (Fixed) */}
        <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-purple-50 to-violet-50 flex-shrink-0">
          <Link to="/student">
            <img
              src="https://res.cloudinary.com/daljxhxzf/image/upload/v1764182404/logo2_vdzczy.png"
              alt="PitchDeck Logo"
              className="h-10"
            />
          </Link>
          <p className="text-sm mt-3 text-gray-500 font-medium">
            Student Portal
          </p>
        </div>

        {/* MIDDLE NAVIGATION (Scrollable only this part) */}
        <nav className="flex-1 overflow-y-auto px-4 py-3 space-y-2 custom-scroll">
          {[
            {
              key: "profile-overview",
              icon: LayoutDashboard,
              label: "Overview",
            },
            { key: "edit-profile", icon: Edit2, label: "Edit Profile" },
            {
              key: "verification",
              icon: CheckCircle,
              label: "Verification Status",
            },
            {
              key: "academic-details",
              icon: GraduationCap,
              label: "Academic Details",
            },
            {
              key: "personal-info",
              icon: Heart,
              label: "Personal Information",
            },
            {
              key: "profile-completion",
              icon: TrendingUp,
              label: "Profile Completion",
            },
            { key: "public-profile", icon: Eye, label: "Public Profile View" },
            {
              key: "security-settings",
              icon: Shield,
              label: "Security & Privacy",
            },
          ].map(({ key, icon: Icon, label }) => (
            <button
              key={key}
              onClick={() => setActiveView(key)}
              className={`sidebar-item w-full cursor-pointer flex items-center gap-3 px-4 py-3 rounded-xl font-semibold text-sm ${
                activeView === key ? "active text-white" : "text-gray-700"
              }`}
            >
              <Icon size={20} />
              <span>{label}</span>
            </button>
          ))}

          <Link
            to="/chat-forum"
            className="sidebar-item w-full flex items-center gap-3 px-4 py-3 rounded-xl font-semibold text-sm"
          >
            <MessageSquare size={18} />
            Chat Forum
          </Link>

          <Link
            to="/cv"
            className="sidebar-item w-full cursor-pointer flex items-center gap-3 px-4 py-3 rounded-xl font-semibold text-sm"
          >
            <FileText size={18} />
            Resume
          </Link>

          <Link
            to="/tracker"
            className="sidebar-item w-full cursor-pointer flex items-center gap-3 px-4 py-3 rounded-xl font-semibold text-sm"
          >
            <Target size={18} />
            Tracker
          </Link>

          <button
            onClick={handleLogout}
            className="sidebar-item cursor-pointer w-full flex items-center gap-3 px-4 py-3 rounded-xl font-semibold text-sm text-red-600 hover:bg-red-50"
          >
            <LogOut size={20} />
            <span>Logout</span>
          </button>
        </nav>

        {/* FOOTER PROFILE (Fixed) */}
        <div className="p-4 border-t border-gray-200 bg-gradient-to-br from-purple-50 to-violet-50 flex-shrink-0">
          <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-white/50">
            {refreshing ? (
              <div className="w-10 h-10 rounded-xl bg-gray-200 skeleton"></div>
            ) : studentData.profile?.photo?.url ? (
              <img
                src={studentData.profile.photo.url}
                alt="Profile"
                className="w-10 h-10 rounded-xl object-cover border-2 border-white shadow-lg"
              />
            ) : (
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-violet-600 flex items-center justify-center text-white font-bold shadow-lg">
                {studentData.name
                  ? studentData.name.charAt(0).toUpperCase()
                  : "U"}
              </div>
            )}

            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-gray-900 truncate">
                {studentData.name || "User"}
              </p>
              <p className="text-xs text-gray-500 font-medium flex items-center gap-1">
                {studentData.profile?.university?.isVerified && (
                  <CheckCircle
                    size={12}
                    className="text-green-600 flex-shrink-0"
                  />
                )}
                <span className="truncate">{studentData.email}</span>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="ml-64 p-8">
        {/* Profile Overview */}
        {activeView === "profile-overview" && (
          <div className="space-y-8 animate-fade-in">
            <div className="text-center">
              <h2 className="text-4xl font-bold text-gray-900 mb-3">
                Profile Overview
              </h2>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto font-medium">
                Welcome to your personalized dashboard. Here's your complete
                profile summary.
              </p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {stats.map((stat, i) => (
                <div
                  key={i}
                  className="card-hover bg-white rounded-2xl p-6 border-2 border-purple-100 shadow-sm"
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

            {/* Main Profile Card */}
            {/* bg-gradient-to-r from-purple-400 via-violet-400 to-fuchsia-400 */}
            <div className="card-hover bg-white rounded-2xl border-2 border-purple-100 overflow-hidden shadow-sm">
              <div className="h-32   relative">
                {/* <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div> */}
              </div>

              <div className="px-8 pb-8 relative -mt-16">
                <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-8">
                  <div className="flex flex-col lg:flex-row lg:items-end gap-6">
                    <div className="relative group">
                      {studentData.profile?.photo?.url ? (
                        <img
                          src={studentData.profile.photo.url}
                          alt="Profile"
                          className="w-32 h-32 rounded-2xl object-cover border-4 border-white shadow-xl transition-transform group-hover:scale-105"
                        />
                      ) : (
                        <div className="w-32 h-32 rounded-2xl bg-gradient-to-br from-purple-500 to-violet-600 flex items-center justify-center text-white text-4xl font-bold border-4 border-white shadow-xl">
                          {studentData.name
                            ? studentData.name.charAt(0).toUpperCase()
                            : "U"}
                        </div>
                      )}
                      {studentData.profile?.university?.isVerified && (
                        <div className="absolute -bottom-2 -right-2 bg-green-500 text-white p-1.5 rounded-full shadow-lg animate-pulse">
                          <CheckCircle size={16} />
                        </div>
                      )}
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center gap-3 mb-1">
                        <h1 className="text-2xl font-bold text-gray-900">
                          {studentData.name || "Student Name"}
                        </h1>
                        {studentData.profile?.university?.isVerified && (
                          <span className="px-3 py-1 rounded-full text-xs font-bold bg-green-100 text-green-700 flex items-center gap-1">
                            <CheckCircle size={12} />
                            Verified
                          </span>
                        )}
                      </div>
                      <p className="text-black font-bold">
                        {studentData.profile?.major || "Major"} •{" "}
                        {studentData.profile?.yearOfStudy || "Year"}
                      </p>
                      <p className="text-sm text-gray-500 font-medium">
                        {studentData.profile?.university?.name || "University"}
                      </p>

                      <div className="flex flex-wrap gap-4 mt-2">
                        <div className="flex items-center gap-2 bg-purple-50 px-3 py-1.5 rounded-lg">
                          <Mail size={16} className="text-gray-400" />
                          <span className="text-sm text-gray-600 font-medium">
                            {studentData.email}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 bg-violet-50 px-3 py-1.5 rounded-lg">
                          <Award size={16} className="text-gray-400" />
                          <span className="text-sm text-gray-600 font-medium capitalize">
                            {studentData.role}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <button
                      onClick={() => fetchUserData(true)}
                      disabled={refreshing}
                      className="px-6 py-3 bg-white text-purple-600 border-2 border-purple-100 rounded-xl font-bold hover:bg-purple-50 transition-all flex items-center gap-2 shadow-sm hover:shadow-md"
                    >
                      <RotateCcw
                        size={18}
                        className={refreshing ? "animate-spin" : ""}
                      />
                      {refreshing ? "Refreshing..." : "Refresh"}
                    </button>
                    <button
                      onClick={() => setActiveView("edit-profile")}
                      className="px-6 py-3 bg-gradient-to-r from-purple-600 to-violet-600 text-white rounded-xl font-bold hover:shadow-xl transition-all flex items-center gap-2 shadow-lg hover:scale-105"
                    >
                      <Edit2 size={18} />
                      Edit Profile
                    </button>
                  </div>
                </div>

                <div className="grid lg:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center border-2 border-purple-100">
                        <Target size={20} className="text-purple-600" />
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-gray-900">
                          Career Interests
                        </h3>
                        <p className="text-sm text-gray-500 font-medium">
                          Your professional direction
                        </p>
                      </div>
                    </div>
                    <div className="space-y-3">
                      <p className="text-gray-700 leading-relaxed font-medium bg-purple-50 p-4 rounded-xl border-2 border-purple-100">
                        {studentData.profile?.careerInterests?.aspirations ||
                          "Add your career aspirations"}
                      </p>
                    </div>
                  </div>

                  {/* <div className="space-y-4">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-10 h-10 rounded-xl bg-violet-50 flex items-center justify-center border-2 border-violet-100">
                        <Award size={20} className="text-violet-600" />
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-gray-900">
                          Skills & Expertise
                        </h3>
                        <p className="text-sm text-gray-500 font-medium">
                          Your technical capabilities
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {studentData.profile?.skills?.technical?.map(
                        (skill, i) => (
                          <span
                            key={i}
                            className="px-3 py-2 bg-gradient-to-r from-purple-50 to-violet-50 text-purple-700 rounded-lg text-sm font-bold border-2 border-purple-100 hover:shadow-md transition-shadow"
                          >
                            {skill.name}
                          </span>
                        )
                      )}
                    </div>
                  </div> */}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Edit Profile View */}
        {activeView === "edit-profile" && editData && (
          <div className="animate-fade-in">
            <div className="mb-8">
              <button
                onClick={() => setActiveView("profile-overview")}
                className="flex items-center gap-2 text-gray-600 hover:text-purple-600 mb-4 font-bold transition-colors group"
              >
                <ArrowLeft
                  size={20}
                  className="group-hover:-translate-x-1 transition-transform"
                />
                Back to Overview
              </button>
              <h2 className="text-3xl font-bold text-gray-900 mb-2">
                Edit Profile
              </h2>
              <p className="text-gray-600 font-medium">
                Update your personal information and preferences
              </p>
            </div>

            <div className="card-hover bg-white rounded-2xl border-2 border-purple-100 p-8 shadow-sm">
              {/* Profile Photo Section */}
              <div className="mb-8 pb-8 border-b-2 border-purple-100">
                <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <Camera size={20} className="text-purple-600" />
                  Profile Photo
                </h3>
                <div className="flex items-center gap-6">
                  {tempImage || editData.profile?.photo?.url ? (
                    <img
                      src={tempImage || editData.profile.photo.url}
                      alt="Preview"
                      className="w-24 h-24 rounded-2xl object-cover border-4 border-purple-100 shadow-lg"
                    />
                  ) : (
                    <div className="w-24 h-24 rounded-2xl bg-purple-50 flex items-center justify-center text-purple-300 border-4 border-purple-100 shadow-lg">
                      <User size={40} />
                    </div>
                  )}
                  <div>
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleImageUpload}
                      className="hidden"
                      accept="image/*"
                    />
                    <div className="flex gap-3">
                      <button
                        onClick={() => fileInputRef.current?.click()}
                        className="px-4 py-2 bg-purple-600 text-white rounded-xl font-bold hover:bg-purple-700 transition-colors shadow-md"
                      >
                        Upload New Photo
                      </button>
                      {tempImage && (
                        <button
                          onClick={handleSaveImage}
                          className="px-4 py-2 bg-green-600 text-white rounded-xl font-bold hover:bg-green-700 transition-colors shadow-md flex items-center gap-2"
                        >
                          <Save size={18} />
                          Save Photo
                        </button>
                      )}
                    </div>
                    <p className="text-xs text-gray-500 mt-2 font-medium">
                      Recommended: Square JPG, PNG. Max 5MB.
                    </p>
                  </div>
                </div>
              </div>

              {/* Form Fields */}
              <div className="grid md:grid-cols-2 gap-6 mb-8">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={editData.name}
                    onChange={(e) =>
                      setEditData({ ...editData, name: e.target.value })
                    }
                    className="w-full p-3 rounded-xl border-2 border-gray-200 focus:border-purple-500 focus:ring-4 focus:ring-purple-500/10 transition-all font-medium"
                  />
                </div>
                {/* <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700">
                    University
                  </label>
                  <input
                    type="text"
                    value={editData.profile.university.name}
                    onChange={(e) =>
                      setEditData({
                        ...editData,
                        profile: {
                          ...editData.profile,
                          university: {
                            ...editData.profile.university,
                            name: e.target.value,
                          },
                        },
                      })
                    }
                    className="w-full p-3 rounded-xl border-2 border-gray-200 focus:border-purple-500 focus:ring-4 focus:ring-purple-500/10 transition-all font-medium"
                  />
                </div> */}
                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700">
                    Course Title
                  </label>
                  <input
                    type="text"
                    value={editData.profile.major}
                    onChange={(e) =>
                      setEditData({
                        ...editData,
                        profile: { ...editData.profile, major: e.target.value },
                      })
                    }
                    className="w-full p-3 rounded-xl border-2 border-gray-200 focus:border-purple-500 focus:ring-4 focus:ring-purple-500/10 transition-all font-medium"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700">
                    Year of Study
                  </label>
                  <select
                    value={editData.profile.yearOfStudy}
                    onChange={(e) =>
                      setEditData({
                        ...editData,
                        profile: {
                          ...editData.profile,
                          yearOfStudy: e.target.value,
                        },
                      })
                    }
                    className="w-full p-3 rounded-xl border-2 border-gray-200 focus:border-purple-500 focus:ring-4 focus:ring-purple-500/10 transition-all font-medium bg-white"
                  >
                    <option value="">Select Year</option>
                    <option value="1">1</option>
                    <option value="2">2</option>
                    <option value="3">3</option>
                    <option value="4">4</option>
                    <option value="Graduate">Graduate</option>
                  </select>
                </div>
              </div>

              {/* Bio Section */}
              <div className="mb-8">
                <label className="text-sm font-bold text-gray-700 mb-2 block">
                  Bio
                </label>
                <textarea
                  value={editData.profile.bio}
                  onChange={(e) =>
                    setEditData({
                      ...editData,
                      profile: { ...editData.profile, bio: e.target.value },
                    })
                  }
                  rows="4"
                  className="w-full p-3 rounded-xl border-2 border-gray-200 focus:border-purple-500 focus:ring-4 focus:ring-purple-500/10 transition-all font-medium resize-none"
                  placeholder="Tell us about yourself..."
                />
              </div>

              {/* Skills Section */}
              <div className="mb-8">
                <label className="text-sm font-bold text-gray-700 mb-2 block">
                  Skills
                </label>
                <div className="flex gap-2 mb-3">
                  <input
                    type="text"
                    value={newSkill}
                    onChange={(e) => setNewSkill(e.target.value)}
                    placeholder="Add a skill (e.g. React, Python)"
                    className="flex-1 p-3 rounded-xl border-2 border-gray-200 focus:border-purple-500 focus:ring-4 focus:ring-purple-500/10 transition-all font-medium"
                    onKeyPress={(e) => e.key === "Enter" && handleAddSkill()}
                  />
                  <button
                    onClick={handleAddSkill}
                    className="px-6 py-3 bg-purple-600 text-white rounded-xl font-bold hover:bg-purple-700 transition-colors shadow-md"
                  >
                    Add
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {editData.profile.skills.technical?.map((skill, i) => (
                    <span
                      key={i}
                      className="px-3 py-2 bg-purple-50 text-purple-700 rounded-lg text-sm font-bold border-2 border-purple-100 flex items-center gap-2"
                    >
                      {skill.name}
                      <button
                        onClick={() => handleRemoveSkill(skill.name)}
                        className="hover:text-red-500 transition-colors"
                      >
                        <X size={14} />
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end gap-4 pt-6 border-t-2 border-purple-100">
                <button
                  onClick={handleCancelEdit}
                  className="px-6 py-3 text-gray-600 font-bold hover:bg-gray-50 rounded-xl transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveProfile}
                  className="px-8 py-3 bg-gradient-to-r from-purple-600 to-violet-600 text-white rounded-xl font-bold hover:shadow-xl transition-all shadow-lg flex items-center gap-2"
                >
                  <Save size={20} />
                  Save Changes
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Verification Status View */}
        {activeView === "verification" && (
          <div className="animate-fade-in space-y-6">
            <h2 className="text-3xl font-bold text-gray-900">
              Verification Status
            </h2>

            {/* Email Verification */}
            <div className="bg-white p-6 rounded-2xl border-2 border-purple-100 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div
                    className={`w-12 h-12 rounded-full flex items-center justify-center ${
                      studentData.isEmailVerified
                        ? "bg-green-100 text-green-600"
                        : "bg-yellow-100 text-yellow-600"
                    }`}
                  >
                    {studentData.isEmailVerified ? (
                      <CheckCircle size={24} />
                    ) : (
                      <AlertCircle size={24} />
                    )}
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">
                      Email Verification
                    </h3>
                    <p className="text-gray-600">{studentData.email}</p>
                  </div>
                </div>
                <span
                  className={`px-4 py-2 rounded-full text-sm font-bold ${
                    studentData.isEmailVerified
                      ? "bg-green-100 text-green-700"
                      : "bg-yellow-100 text-yellow-700"
                  }`}
                >
                  {studentData.isEmailVerified ? "Verified" : "Pending"}
                </span>
              </div>
            </div>

            {/* University Verification */}
            <div className="bg-white p-6 rounded-2xl border-2 border-purple-100 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-4">
                  <div
                    className={`w-12 h-12 rounded-full flex items-center justify-center ${
                      studentData.profile?.university?.isVerified
                        ? "bg-green-100 text-green-600"
                        : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {studentData.profile?.university?.isVerified ? (
                      <CheckCircle size={24} />
                    ) : (
                      <School size={24} />
                    )}
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">
                      University Verification
                    </h3>
                    <p className="text-gray-600">
                      {studentData.profile?.university?.name ||
                        "No university set"}
                    </p>
                  </div>
                </div>
                <span
                  className={`px-4 py-2 rounded-full text-sm font-bold ${
                    studentData.profile?.university?.isVerified
                      ? "bg-green-100 text-green-700"
                      : "bg-gray-100 text-gray-700"
                  }`}
                >
                  {studentData.profile?.university?.isVerified
                    ? "Verified"
                    : "Unverified"}
                </span>
              </div>

              {!studentData.profile?.university?.isVerified && (
                <div className="bg-purple-50 p-6 rounded-xl border border-purple-100">
                  <h4 className="font-bold text-gray-900 mb-2">
                    Verify your student status
                  </h4>
                  <p className="text-sm text-gray-600 mb-4">
                    Enter your university email address (.edu) to receive a
                    verification link.
                  </p>
                  <div className="flex gap-3">
                    <input
                      type="email"
                      placeholder="yourname@university.edu"
                      value={universityEmail}
                      onChange={(e) => setUniversityEmail(e.target.value)}
                      className="flex-1 p-3 rounded-xl border-2 border-gray-200 focus:border-purple-500 focus:ring-4 focus:ring-purple-500/10 transition-all"
                    />
                    <button
                      onClick={handleSendUniversityVerification}
                      className="px-6 py-3 bg-purple-600 text-white rounded-xl font-bold hover:bg-purple-700 transition-colors shadow-md"
                    >
                      Send Link
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Academic Details View */}
        {activeView === "academic-details" && editData && (
          <div className="animate-fade-in space-y-6">
            <h2 className="text-3xl font-bold text-gray-900 mb-6">
              Academic Details
            </h2>
            <div className="bg-white p-8 rounded-2xl border-2 border-purple-100 shadow-sm space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                {/* <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700">
                    University
                  </label>
                  <input
                    type="text"
                    value={editData.profile.university.name}
                    onChange={(e) =>
                      setEditData({
                        ...editData,
                        profile: {
                          ...editData.profile,
                          university: {
                            ...editData.profile.university,
                            name: e.target.value,
                          },
                        },
                      })
                    }
                    className="w-full p-3 rounded-xl border-2 border-gray-200 focus:border-purple-500 focus:ring-4 focus:ring-purple-500/10 transition-all font-medium"
                  />
                </div> */}
                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700">
                    Course Title
                  </label>
                  <input
                    type="text"
                    value={editData.profile.major}
                    onChange={(e) =>
                      setEditData({
                        ...editData,
                        profile: { ...editData.profile, major: e.target.value },
                      })
                    }
                    className="w-full p-3 rounded-xl border-2 border-gray-200 focus:border-purple-500 focus:ring-4 focus:ring-purple-500/10 transition-all font-medium"
                  />
                </div>
                {/* <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700">
                    Minor
                  </label>
                  <input
                    type="text"
                    value={editData.profile.minor || ""}
                    onChange={(e) =>
                      setEditData({
                        ...editData,
                        profile: { ...editData.profile, minor: e.target.value },
                      })
                    }
                    className="w-full p-3 rounded-xl border-2 border-gray-200 focus:border-purple-500 focus:ring-4 focus:ring-purple-500/10 transition-all font-medium"
                  />
                </div> */}
                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700">
                    Year of Study
                  </label>
                  <select
                    value={editData.profile.yearOfStudy}
                    onChange={(e) =>
                      setEditData({
                        ...editData,
                        profile: {
                          ...editData.profile,
                          yearOfStudy: e.target.value,
                        },
                      })
                    }
                    className="w-full p-3 rounded-xl border-2 border-gray-200 focus:border-purple-500 focus:ring-4 focus:ring-purple-500/10 transition-all font-medium bg-white"
                  >
                    <option value="">Select Year</option>
                    <option value="1">1</option>
                    <option value="2">2</option>
                    <option value="3">3</option>
                    <option value="4">4</option>
                    <option value="Graduate">Graduate</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end pt-6">
                <button
                  onClick={handleSaveProfile}
                  className="px-8 py-3 bg-purple-600 text-white rounded-xl font-bold hover:bg-purple-700 transition-colors shadow-lg flex items-center gap-2"
                >
                  <Save size={20} />
                  Save Changes
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Personal Information View */}
        {activeView === "personal-info" && editData && (
          <div className="animate-fade-in space-y-6">
            <h2 className="text-3xl font-bold text-gray-900 mb-6">
              Personal Information
            </h2>
            <div className="bg-white p-8 rounded-2xl border-2 border-purple-100 shadow-sm space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-700">Bio</label>
                <textarea
                  value={editData.profile.bio}
                  onChange={(e) =>
                    setEditData({
                      ...editData,
                      profile: { ...editData.profile, bio: e.target.value },
                    })
                  }
                  rows="6"
                  className="w-full p-3 rounded-xl border-2 border-gray-200 focus:border-purple-500 focus:ring-4 focus:ring-purple-500/10 transition-all font-medium resize-none"
                  placeholder="Tell us about yourself..."
                />
              </div>
              <div className="flex justify-end pt-6">
                <button
                  onClick={handleSaveProfile}
                  className="px-8 py-3 bg-purple-600 text-white rounded-xl font-bold hover:bg-purple-700 transition-colors shadow-lg flex items-center gap-2"
                >
                  <Save size={20} />
                  Save Changes
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Profile Completion View */}
        {activeView === "profile-completion" && wizardData && (
          <div className="animate-fade-in space-y-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-3xl font-bold text-gray-900">
                Profile Completion
              </h2>
              <div className="flex items-center gap-3 bg-white px-4 py-2 rounded-xl border border-purple-100 shadow-sm">
                <span className="text-sm font-bold text-gray-600">
                  Overall Progress
                </span>
                <span className="text-2xl font-bold text-purple-600">
                  {wizardData.overallCompletion}%
                </span>
              </div>
            </div>

            <div className="grid gap-4">
              {wizardData.wizardSteps.map((step) => (
                <div
                  key={step.step}
                  className={`p-6 rounded-2xl border-2 transition-all ${
                    step.completed
                      ? "bg-green-50 border-green-100"
                      : "bg-white border-gray-100"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                          step.completed
                            ? "bg-green-200 text-green-700"
                            : "bg-gray-100 text-gray-500"
                        }`}
                      >
                        {step.completed ? <CheckCircle size={20} /> : step.step}
                      </div>
                      <div>
                        <h3
                          className={`font-bold text-lg ${
                            step.completed ? "text-green-900" : "text-gray-900"
                          }`}
                        >
                          {step.title}
                        </h3>
                        <p className="text-sm text-gray-500">
                          {step.completed
                            ? "Completed"
                            : `Missing: ${step.fields.join(", ")}`}
                        </p>
                      </div>
                    </div>
                    {!step.completed && (
                      <button
                        onClick={() => setActiveView("edit-profile")}
                        className="px-4 py-2 text-purple-600 font-bold hover:bg-purple-50 rounded-lg transition-colors"
                      >
                        Complete Now
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Other Views Placeholder */}
        {["public-profile", "security-settings"].includes(activeView) && (
          <div className="flex flex-col items-center justify-center h-96 text-center animate-fade-in">
            <div className="w-24 h-24 bg-purple-50 rounded-full flex items-center justify-center mb-6 animate-bounce">
              <LayoutDashboard size={48} className="text-purple-300" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-2">
              Coming Soon
            </h3>
            <p className="text-gray-500 font-medium max-w-md">
              This section is currently under development. Check back later for
              updates!
            </p>
          </div>
        )}
      </div>

      {/* Image Crop Modal */}
      {showCropModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in">
          <div className="bg-white rounded-2xl p-8 max-w-md w-full mx-4 shadow-2xl">
            <h3 className="text-xl font-bold mb-4">Adjust Profile Photo</h3>
            <div className="aspect-square bg-gray-100 rounded-xl mb-6 overflow-hidden">
              <img
                src={tempImage}
                alt="Crop preview"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => {
                  setShowCropModal(false);
                  setTempImage(null);
                }}
                className="px-4 py-2 text-gray-600 font-bold hover:bg-gray-50 rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveImage}
                className="px-6 py-2 bg-purple-600 text-white rounded-xl font-bold hover:bg-purple-700 transition-colors shadow-lg"
              >
                Save Photo
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
