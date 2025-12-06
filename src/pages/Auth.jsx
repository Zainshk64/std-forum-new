import React, { useState, useEffect } from 'react';
import {
  ArrowRight, Eye, EyeOff, Mail, Lock, User, AlertCircle,
  CheckCircle, Loader, Sparkles, BookOpen, GraduationCap, School,
  UserPlus, LogIn, X, MailCheck
} from 'lucide-react';
import backe from '../../public/backe.png';
import logo2 from '../../public/logo2.png';

const InputField = ({ icon: Icon, label, name, type = 'text', value, onChange, error, disabled, ...props }) => (
  <div className="space-y-2">
    <label htmlFor={name} className="block text-sm font-semibold text-white">
      {label} {props.required && <span className="text-red-500">*</span>}
    </label>
    <div className="relative">
      <Icon size={18} className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none z-10" />
      <input
        id={name}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        className={`input-field w-full pl-12 pr-4 py-3 border-2 rounded-xl bg-black bg-opacity-80 outline-none transition text-white
          ${error ? 'border-red-500 focus:border-red-500' : 'border-gray-400 focus:border-purple-500'}
          ${disabled ? 'disabled:bg-gray-50 disabled:cursor-not-allowed' : ''}`}
        disabled={disabled}
        {...props}
      />
      {error && (
        <p className="mt-1 text-xs text-red-300 font-medium">{error}</p>
      )}
    </div>
  </div>
);

export default function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [showEmailVerificationModal, setShowEmailVerificationModal] = useState(false);
  const [registeredEmail, setRegisteredEmail] = useState('');
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    major: '',
    yearOfStudy: '',
    universityName: ''
  });

  const API_BASE_URL = 'https://std-backend-production.up.railway.app/api/auth';

  useEffect(() => {
    resetForm();
  }, [isLogin]);

  const resetForm = () => {
    setErrors({});
    setSuccess('');
    setFormData({
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
      major: '',
      yearOfStudy: '',
      universityName: ''
    });
  };

  const validateField = (name, value) => {
    const newErrors = { ...errors };
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    
    switch (name) {
      case 'email':
        if (!value?.trim()) newErrors.email = 'Email is required';
        else if (!emailRegex.test(value)) newErrors.email = 'Invalid email format';
        else delete newErrors.email;
        break;
      
      case 'password':
        if (!value) newErrors.password = 'Password is required';
        else if (value.length < 6) newErrors.password = 'Password must be at least 6 characters';
        else delete newErrors.password;
        break;
      
      case 'name':
        if (!isLogin && !value?.trim()) newErrors.name = 'Name is required';
        else delete newErrors.name;
        break;
      
      case 'major':
        if (!isLogin && !value?.trim()) newErrors.major = 'Major is required';
        else delete newErrors.major;
        break;
      
      case 'yearOfStudy':
        if (!isLogin && !value) newErrors.yearOfStudy = 'Year of study is required';
        else delete newErrors.yearOfStudy;
        break;
      
      case 'universityName':
        if (!isLogin && !value?.trim()) newErrors.universityName = 'University name is required';
        else delete newErrors.universityName;
        break;
      
      case 'confirmPassword':
        if (!isLogin && value !== formData.password) {
          newErrors.confirmPassword = 'Passwords do not match';
        } else delete newErrors.confirmPassword;
        break;
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.email?.trim()) newErrors.email = 'Email is required';
    if (!formData.password) newErrors.password = 'Password is required';
    
    if (!isLogin) {
      if (!formData.name?.trim()) newErrors.name = 'Name is required';
      if (!formData.major?.trim()) newErrors.major = 'Major is required';
      if (!formData.yearOfStudy) newErrors.yearOfStudy = 'Year of study is required';
      if (!formData.universityName?.trim()) newErrors.universityName = 'University name is required';
      if (formData.password !== formData.confirmPassword) {
        newErrors.confirmPassword = 'Passwords do not match';
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    validateField(name, value);
    setErrors(prev => ({ ...prev, general: '' }));
  };

  const handleApiCall = async (url, data) => {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify(data),
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);
      const responseData = await response.json();
      
      if (!response.ok) {
        if (responseData.errors && Array.isArray(responseData.errors)) {
          const backendErrors = {};
          responseData.errors.forEach(err => {
            backendErrors[err.field || 'general'] = err.message;
          });
          setErrors(backendErrors);
          throw new Error('Validation failed');
        }
        throw new Error(responseData.message || `HTTP error! status: ${response.status}`);
      }
      
      return responseData;
    } catch (err) {
      if (err.name === 'AbortError') {
        throw new Error('Request timed out. Please try again.');
      }
      if (err.name === 'TypeError' && err.message.includes('Failed to fetch')) {
        throw new Error('Cannot connect to server. Please ensure the backend is running on port 5000.');
      }
      throw err;
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    
    setLoading(true);
    setErrors({});
    setSuccess('');

    try {
      const data = await handleApiCall(`${API_BASE_URL}/login`, {
        email: formData.email,
        password: formData.password
      });

      setSuccess('Login successful! Redirecting...');
      localStorage.setItem('authToken', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      localStorage.setItem('role', JSON.stringify(data.user.role))
      localStorage.setItem('userId', JSON.stringify(data.user.id))





      
      setTimeout(() => {
        if (data.user.role === 'admin') {
          window.location.href = '/admin';
        } else {
          window.location.href = '/student';
        }
      }, 1500);
    } catch (err) {
      const errorMessage = err.message || 'Login failed. Please check your credentials.';
      
      if (errorMessage.includes('not activated') || errorMessage.includes('activation')) {
        setErrors(prev => ({ 
          ...prev, 
          general: 'Your account is not activated. Please check your email inbox for the verification link to activate your account.' 
        }));
      } else {
        setErrors(prev => ({ 
          ...prev, 
          general: errorMessage 
        }));
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    
    setLoading(true);
    setErrors({});
    setSuccess('');

    try {
      const requestData = {
        name: formData.name,
        email: formData.email,
        password: formData.password,
        profile: {
          major: formData.major,
          yearOfStudy: formData.yearOfStudy,
          university: {
            name: formData.universityName
          }
        }
      };

      await handleApiCall(`${API_BASE_URL}/register`, requestData);
      
      setRegisteredEmail(formData.email);
      setShowEmailVerificationModal(true);
      resetForm();
    } catch (err) {
      setErrors(prev => ({ 
        ...prev, 
        general: err.message || 'Registration failed. Please try again.' 
      }));
    } finally {
      setLoading(false);
    }
  };

  const handleToggleAuth = () => {
    setIsLogin(!isLogin);
    resetForm();
  };

  const handleOAuth = (provider) => {
    setErrors({ general: `${provider} authentication not implemented yet` });
  };

  return (
    <div className={`bg-white text-white ${isLogin &&  "pb-64 pt-14" } min-h-screen flex items-center justify-center overflow-hidden`} 
         style={{ 
           fontFamily: "'Space Grotesk', 'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
           backgroundImage: "url('https://res.cloudinary.com/db24rqgoi/image/upload/v1765051090/backe_j9436o_czry1u.jpg')",
          // backgroundImage: "url('/auth-bg.png')",
           backgroundSize: 'cover',
           backgroundPosition: 'center',
           backgroundRepeat: 'no-repeat'
         }}
         >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=Inter:wght@400;500;600;700&display=swap');
       
        .gradient-text {
          background: linear-gradient(135deg, #7c3aed 0%, #a855f7 50%, #c084fc 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          animation: gradientShift 3s ease infinite;
          background-size: 200% 200%;
        }
        @keyframes gradientShift {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }
        .btn-primary {
          background: linear-gradient(135deg, #7c3aed 0%, #a855f7 100%);
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .btn-primary:hover:not(:disabled) {
          box-shadow: 0 20px 40px rgba(124, 58, 237, 0.3);
          transform: translateY(-2px);
        }
        .btn-primary:disabled {
          opacity: 0.7;
          cursor: not-allowed;
        }
        .input-field:focus {
          border-color: #7c3aed;
          box-shadow: 0 0 0 3px rgba(124, 58, 237, 0.1);
        }
        @keyframes slideIn {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-slide-in { animation: slideIn 0.6s ease-out; }
      `}</style>

      {showEmailVerificationModal && (
        <div className="fixed inset-0 bg-black/50 bg-opacity-50 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-2xl p-8 max-w-md w-full shadow-2xl animate-slide-in">
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                  <MailCheck className="w-6 h-6 text-green-600" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900">Check Your Email</h2>
              </div>
              <button
                onClick={() => {
                  setShowEmailVerificationModal(false);
                  setIsLogin(true);
                }}
                className="text-gray-400 hover:text-gray-600 transition">
                <X size={24} />
              </button>
            </div>
            
            <div className="space-y-4">
              <p className="text-gray-700">
                We've sent a verification email to:
              </p>
              <p className="text-purple-600 font-semibold text-lg">{registeredEmail}</p>
              
              <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded">
                <p className="text-sm text-gray-700">
                  <strong>Next steps:</strong>
                </p>
                <ol className="list-decimal list-inside text-sm text-gray-600 mt-2 space-y-1">
                  <li>Open your email inbox</li>
                  <li>Find the verification email from PitchDeck</li>
                  <li>Click the verification link</li>
                  <li>Return here to login</li>
                </ol>
              </div>
              
              <p className="text-xs text-gray-500 mt-4">
                Didn't receive the email? Check your spam folder or try registering again.
              </p>
              
              <button
                onClick={() => {
                  setShowEmailVerificationModal(false);
                  setIsLogin(true);
                }}
                className="btn-primary w-full py-3 rounded-full font-semibold text-white mt-6 shadow-lg">
                Got it, take me to login
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Logo in top left corner */}
      <div className="absolute top-1 left-8 z-20">
        <img 
          src='https://res.cloudinary.com/daljxhxzf/image/upload/v1764182404/logo2_vdzczy.png' 
          alt="PitchDeck Logo" 
          className="w-60 h-20"
        />
      </div>

      <div className="relative z-10 w-full max-w-md px-4 lg:ml-auto lg:mr-30 py-24">
        <div className="animate-slide-in">
          <div className="text-center mb-6">
            <h1 className="text-3xl font-bold mb-3 text-white">
              {isLogin ? 'Login' : 'Sign Up'}
            </h1>
          </div>

          {errors.general && (
            <div className="mb-4 p-3 rounded-full bg-red-50 bg-opacity-10 backdrop-blur-sm border-2 border-red-200 flex items-start gap-3 animate-slide-in">
              <AlertCircle size={18} className="text-red-300 flex-shrink-0 mt-0.5" />
              <p className="text-red-300 text-sm font-medium">{errors.general}</p>
            </div>
          )}

          {success && (
            <div className="mb-4 p-3 rounded-full bg-green-50 bg-opacity-10 backdrop-blur-sm border-2 border-green-200 flex items-start gap-3 animate-slide-in">
              <CheckCircle size={18} className="text-green-300 flex-shrink-0 mt-0.5" />
              <p className="text-green-300 text-sm font-medium">{success}</p>
            </div>
          )}

          <form onSubmit={isLogin ? handleLogin : handleRegister} className="space-y-4 mb-6">
            {!isLogin && (
              <div className="space-y-2">
                <label htmlFor="name" className="block text-sm font-semibold text-white">
                  Full Name <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <User size={16} className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none z-10" />
                  <input
                    id="name"
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="Enter your full name"
                    className={`input-field w-full pl-12 pr-4 py-3 border-2 rounded-full bg-black bg-opacity-80 text-white
                      ${errors.name ? 'border-red-500' : 'border-gray-400 focus:border-purple-500'}`}
                    disabled={loading}
                    required={!isLogin}
                  />
                </div>
                {errors.name && (
                  <p className="mt-1 text-xs text-red-300 font-medium">{errors.name}</p>
                )}
              </div>
            )}

            <div className="space-y-2">
              <label htmlFor="email" className="block text-sm font-semibold text-white">
                Email Address <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Mail size={16} className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none z-10" />
                <input
                  id="email"
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="you@example.com"
                  className={`input-field w-full pl-12 pr-4 py-3 border-2 rounded-full bg-black bg-opacity-80 text-white
                    ${errors.email ? 'border-red-500' : 'border-gray-400 focus:border-purple-500'}`}
                  disabled={loading}
                  required
                />
              </div>
              {errors.email && (
                <p className="mt-1 text-xs text-red-300 font-medium">{errors.email}</p>
              )}
            </div>

            {!isLogin && (
              <>
                <div className="space-y-2">
                  <label htmlFor="major" className="block text-sm font-semibold text-white">
                    Major/Course <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <BookOpen size={16} className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none z-10" />
                    <input
                      id="major"
                      type="text"
                      name="major"
                      value={formData.major}
                      onChange={handleInputChange}
                      placeholder="e.g., Computer Science"
                      className={`input-field w-full pl-12 pr-4 py-3 border-2 rounded-full bg-black bg-opacity-80 text-white
                        ${errors.major ? 'border-red-500' : 'border-gray-400 focus:border-purple-500'}`}
                      disabled={loading}
                      required={!isLogin}
                    />
                  </div>
                  {errors.major && (
                    <p className="mt-1 text-xs text-red-300 font-medium">{errors.major}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <label htmlFor="yearOfStudy" className="block text-sm font-semibold text-white">
                    Year of Study <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <GraduationCap size={16} className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none z-10" />
                    <select
                      id="yearOfStudy"
                      name="yearOfStudy"
                      value={formData.yearOfStudy}
                      onChange={handleInputChange}
                      className={`input-field w-full pl-12 pr-10 py-3 border-2 rounded-full bg-black bg-opacity-80 appearance-none cursor-pointer text-white
                        ${errors.yearOfStudy ? 'border-red-500' : 'border-gray-400 focus:border-purple-500'}`}
                      disabled={loading}
                      required={!isLogin}
                    >
                      <option value="" className="text-white bg-gray-400">Select year of study</option>
                      <option value="1" className="text-white bg-gray-400">1</option>
                      <option value="2" className="text-white bg-gray-400">2</option>
                      <option value="3" className="text-white bg-gray-400">3</option>
                      <option value="4" className="text-white bg-gray-400">4</option>
                      <option value="graduate" className="text-white bg-gray-400">Graduate</option>



                    </select>
                  </div>
                  {errors.yearOfStudy && (
                    <p className="mt-1 text-xs text-red-300 font-medium">{errors.yearOfStudy}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <label htmlFor="universityName" className="block text-sm font-semibold text-white">
                    University Name <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <School size={16} className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none z-10" />
                    <input
                      id="universityName"
                      type="text"
                      name="universityName"
                      value={formData.universityName}
                      onChange={handleInputChange}
                      placeholder="e.g., University of Example"
                      className={`input-field w-full pl-12 pr-4 py-3 border-2 rounded-full bg-black bg-opacity-80 text-white
                        ${errors.universityName ? 'border-red-500' : 'border-gray-400 focus:border-purple-500'}`}
                      disabled={loading}
                      required={!isLogin}
                    />
                  </div>
                  {errors.universityName && (
                    <p className="mt-1 text-xs text-red-300 font-medium">{errors.universityName}</p>
                  )}
                </div>
              </>
            )}

            <div className="space-y-2">
              <label htmlFor="password" className="block text-sm font-semibold text-white">
                Password <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Lock size={16} className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none z-10" />
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  placeholder="••••••••"
                  className={`input-field w-full pl-12 pr-12 py-3 border-2 rounded-full bg-black bg-opacity-80 text-white
                    ${errors.password ? 'border-red-500' : 'border-gray-400 focus:border-purple-500'}`}
                  disabled={loading}
                  required
                  minLength={6}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-purple-400 transition disabled:opacity-50"
                  disabled={loading}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-xs text-red-300 font-medium">{errors.password}</p>
              )}
            </div>

            {!isLogin && (
              <div className="space-y-2">
                <label htmlFor="confirmPassword" className="block text-sm font-semibold text-white">
                  Confirm Password <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Lock size={16} className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none z-10" />
                  <input
                    id="confirmPassword"
                    type={showConfirmPassword ? 'text' : 'password'}
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleInputChange}
                    placeholder="••••••••"
                    className={`input-field w-full pl-12 pr-12 py-3 border-2 rounded-full bg-black bg-opacity-80 text-white
                      ${errors.confirmPassword ? 'border-red-500' : 'border-gray-400 focus:border-purple-500'}`}
                    disabled={loading}
                    required={!isLogin}
                    minLength={6}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-purple-400 transition disabled:opacity-50"
                    disabled={loading}
                  >
                    {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {errors.confirmPassword && (
                  <p className="mt-1 text-xs text-red-300 font-medium">{errors.confirmPassword}</p>
                )}
              </div>
            )}

            {isLogin && (
              <div className="flex justify-end">
                <button type="button" className="text-sm text-purple-300 hover:text-purple-200 font-medium transition">
                  Forgot password?
                </button>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full py-3 rounded-full font-semibold text-white flex items-center justify-center gap-2 shadow-lg disabled:opacity-70 disabled:cursor-not-allowed transition-all"
            >
              {loading ? (
                <>
                  <Loader size={16} className="animate-spin" />
                  <span>{isLogin ? 'Signing in...' : 'Creating account...'}</span>
                </>
              ) : (
                <>
                  <span>{isLogin ? 'Sign In' : 'Create Account'}</span>
                </>
              )}
            </button>
          </form>

          <div className="text-center">
            <p className="text-gray-200 text-sm">
              {isLogin ? "Don't have an account? " : 'Already have an account? '}
              <button
                type="button"
                onClick={handleToggleAuth}
                disabled={loading}
                className="text-purple-300 hover:text-purple-200 font-bold hover:underline transition disabled:opacity-70"
              >
                {isLogin ? 'Sign up' : 'Sign in'}
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}