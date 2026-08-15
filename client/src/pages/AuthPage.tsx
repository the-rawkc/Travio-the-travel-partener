import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import { useNotificationStore } from '../store/useNotificationStore';
import { useThemeStore } from '../store/useThemeStore';
import { User as UserIcon, Lock, Mail, ArrowRight, Eye, EyeOff } from 'lucide-react';
import { authApi } from '../api/auth';

interface ValidationErrors {
  name?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
}

const AuthPage: React.FC = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [isLoading, setIsLoading] = useState(false);

  const navigate = useNavigate();
  const setAuth = useAuthStore((state) => state.setAuth);
  const addToast = useNotificationStore((state) => state.addToast);
  const theme = useThemeStore((state) => state.theme);

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const validationErrors: ValidationErrors = {};

    if (!isLogin && !name.trim()) {
      validationErrors.name = 'Full name is required';
    }

    if (!email) {
      validationErrors.email = 'Email is required';
    } else if (!emailRegex.test(email)) {
      validationErrors.email = 'Enter a valid email address';
    }

    if (!password) {
      validationErrors.password = 'Password is required';
    } else if (password.length < 8) {
      validationErrors.password = 'Password must be at least 8 characters long';
    }

    if (!isLogin && password !== confirmPassword) {
      validationErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors(validationErrors);

    if (Object.keys(validationErrors).length === 0) {
      setIsLoading(true);
      try {
        if (isLogin) {
          const response = await authApi.login({ email, password });
          setAuth(response.user, response.accessToken);
          addToast(`Welcome back, ${response.user.name}!`, 'success');
        } else {
          const response = await authApi.register({ name, email, password });
          setAuth(response.user, response.accessToken);
          addToast('Account created successfully!', 'success');
        }
        navigate('/travel');
      } catch (error: any) {
        console.error('Auth error:', error);
        addToast(error.message || 'Authentication failed. Please try again.', 'error');
      } finally {
        setIsLoading(false);
      }
    }
  };

  return (
    <div
      className="relative min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 bg-mesh-dark"
    >

      <div className="relative z-10 w-full max-w-md my-8">
        <div className={`p-8 rounded-3xl shadow-2xl border backdrop-blur-md transition-all duration-300 ${theme === 'dark'
          ? 'bg-slate-900/70 border-white/10 text-slate-100'
          : 'bg-white/95 border-slate-200 text-slate-800'
          }`}>
          <div className="text-center mb-8">
            <h2 className={`text-3xl font-extrabold tracking-tight ${theme === 'dark' ? 'text-white' : 'text-slate-900'
              }`}>
              {isLogin ? 'Welcome Back' : 'Join Travio'}
            </h2>
            <p className="text-sm text-slate-405 mt-2 font-medium">
              {isLogin ? 'Find your next adventure companions' : 'Start your collaborative travel journey'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Full Name (Sign Up Only) */}
            {!isLogin && (
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5" htmlFor="name">
                  Full Name
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                    <UserIcon className="h-4.5 w-4.5" />
                  </span>
                  <input
                    type="text"
                    id="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className={`w-full pl-11 pr-3 py-2.5 rounded-xl border focus:outline-none focus:ring-4 transition-all duration-200 ${theme === 'dark'
                      ? 'bg-slate-950/60 border-white/5 text-slate-100 placeholder-slate-600 focus:border-indigo-500/80 focus:ring-indigo-500/10'
                      : 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400 focus:border-indigo-500/80 focus:ring-indigo-500/10'
                      } ${errors.name ? 'border-red-500 focus:ring-red-500/10' : ''}`}
                    placeholder="Enter your name"
                  />
                </div>
                {errors.name && <p className="text-red-550 text-xs mt-1">{errors.name}</p>}
              </div>
            )}

            {/* Email Address */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5" htmlFor="email">
                Email Address
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                  <Mail className="h-4.5 w-4.5" />
                </span>
                <input
                  type="text"
                  id="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={`w-full pl-11 pr-3 py-2.5 rounded-xl border focus:outline-none focus:ring-4 transition-all duration-200 ${theme === 'dark'
                    ? 'bg-slate-950/60 border-white/5 text-slate-100 placeholder-slate-600 focus:border-indigo-500/80 focus:ring-indigo-500/10'
                    : 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400 focus:border-indigo-500/80 focus:ring-indigo-500/10'
                    } ${errors.email ? 'border-red-500 focus:ring-red-500/10' : ''}`}
                  placeholder="name@example.com"
                />
              </div>
              {errors.email && <p className="text-red-550 text-xs mt-1">{errors.email}</p>}
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5" htmlFor="password">
                Password
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                  <Lock className="h-4.5 w-4.5" />
                </span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`w-full pl-11 pr-10 py-2.5 rounded-xl border focus:outline-none focus:ring-4 transition-all duration-200 ${theme === 'dark'
                    ? 'bg-slate-950/60 border-white/5 text-slate-100 placeholder-slate-600 focus:border-indigo-500/80 focus:ring-indigo-500/10'
                    : 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400 focus:border-indigo-500/80 focus:ring-indigo-500/10'
                    } ${errors.password ? 'border-red-500 focus:ring-red-500/10' : ''}`}
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-200"
                >
                  {showPassword ? <EyeOff className="h-4.5 w-4.5" /> : <Eye className="h-4.5 w-4.5" />}
                </button>
              </div>
              {errors.password && <p className="text-red-550 text-xs mt-1">{errors.password}</p>}
            </div>

            {/* Confirm Password (Sign Up Only) */}
            {!isLogin && (
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5" htmlFor="confirm-password">
                  Confirm Password
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                    <Lock className="h-4.5 w-4.5" />
                  </span>
                  <input
                    type="password"
                    id="confirm-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className={`w-full pl-11 pr-3 py-2.5 rounded-xl border focus:outline-none focus:ring-4 transition-all duration-200 ${theme === 'dark'
                      ? 'bg-slate-950/60 border-white/5 text-slate-100 placeholder-slate-600 focus:border-indigo-500/80 focus:ring-indigo-500/10'
                      : 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400 focus:border-indigo-500/80 focus:ring-indigo-500/10'
                      } ${errors.confirmPassword ? 'border-red-500 focus:ring-red-500/10' : ''}`}
                    placeholder="••••••••"
                  />
                </div>
                {errors.confirmPassword && <p className="text-red-550 text-xs mt-1">{errors.confirmPassword}</p>}
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className={`w-full bg-gradient-to-r from-indigo-600 via-indigo-650 to-purple-650 hover:from-indigo-500 hover:to-purple-550 text-white font-bold py-3.5 rounded-xl shadow-lg hover:shadow-indigo-550/20 flex items-center justify-center gap-2 transition-all duration-200 active:scale-[0.98] ${isLoading ? 'opacity-50 cursor-not-allowed' : ''
                }`}
            >
              <span>{isLoading ? 'Processing...' : (isLogin ? 'Sign In' : 'Create Account')}</span>
              {!isLoading && <ArrowRight className="h-4 w-4" />}
            </button>
          </form>

          {/* Toggle between Login and Signup */}
          <div className="mt-6 text-center border-t border-slate-700/30 pt-6">
            <p className="text-sm text-slate-400">
              {isLogin ? "New to Travio?" : "Already have an account?"}
              <button
                className="text-blue-500 hover:text-blue-400 font-semibold ml-1.5 focus:outline-none hover:underline"
                onClick={() => {
                  setIsLogin(!isLogin);
                  setErrors({});
                }}
              >
                {isLogin ? 'Sign Up' : 'Log In'}
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;
