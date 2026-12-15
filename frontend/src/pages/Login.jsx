import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Mail, Lock, ArrowRight, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

import { useTranslation } from 'react-i18next';
import BrandLogo from '../components/common/BrandLogo';

const Login = () => {
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const fromPath = location.state?.from?.pathname;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const data = await login(email, password);
      toast.success('Welcome back!');
      const u = data?.user;
      if (fromPath) {
        navigate(fromPath, { replace: true });
      } else if (u?.role === 'ROLE_INTELLECTUAL' && (!u?.isVerified || u?.status !== 'ACTIVE')) {
        navigate('/contributor-verification');
      } else if (['ROLE_ADMIN', 'ROLE_SUPER_ADMIN', 'ROLE_EDITOR'].includes(u?.role)) {
        navigate('/admin');
      } else {
        navigate('/');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Login failed. Please check your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left Panel - Decorative */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-blue-900 via-blue-800 to-neutral-900 relative overflow-hidden">
        {/* Pattern overlay */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-0 w-96 h-96 bg-white/20 rounded-full -translate-x-1/2 -translate-y-1/2"></div>
          <div className="absolute bottom-0 right-0 w-[600px] h-[600px] bg-white/10 rounded-full translate-x-1/4 translate-y-1/4"></div>
        </div>
        
        <div className="relative z-10 p-12 flex flex-col justify-between h-full">
          {/* Logo */}
          <Link to="/" className="inline-flex items-center" aria-label="BEFA Press Home">
            <BrandLogo variant="horizontal" theme="dark" size="lg" showTagline />
          </Link>
          
          {/* Quote */}
          <div className="text-white max-w-md">
            <blockquote className="text-3xl font-serif font-bold leading-relaxed mb-6">
              "Stay informed with Ethiopia's most trusted source for news and expert analysis."
            </blockquote>
            <p className="text-blue-200">Breaking Ethiopian Facts & Articles</p>
          </div>
          
          {/* Stats */}
          <div className="flex gap-12">
            <div>
              <p className="text-3xl font-bold text-white">10K+</p>
              <p className="text-blue-200 text-sm">Daily Readers</p>
            </div>
            <div>
              <p className="text-3xl font-bold text-white">500+</p>
              <p className="text-blue-200 text-sm">Articles</p>
            </div>
            <div>
              <p className="text-3xl font-bold text-white">50+</p>
              <p className="text-blue-200 text-sm">Contributors</p>
            </div>
          </div>
        </div>
      </div>

      {/* Right Panel - Login Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-4 sm:p-8 bg-neutral-50">
        <div className="w-full max-w-md">
          {/* Mobile Logo */}
          <div className="lg:hidden text-center mb-6 sm:mb-8">
            <Link to="/" className="inline-flex items-center justify-center" aria-label="BEFA Press Home">
              <BrandLogo variant="horizontal" theme="light" size="md" />
            </Link>
          </div>

          {/* Form Card */}
          <div className="bg-white rounded-2xl shadow-xl p-5 sm:p-8">
            <div className="text-center mb-6 sm:mb-8">
              <h1 className="font-serif text-2xl sm:text-3xl font-bold text-neutral-900">{t('auth.loginTitle')}</h1>
              <p className="text-neutral-500 mt-2 text-sm sm:text-base">{t('auth.loginSubtitle')}</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Email */}
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  {t('auth.email')}
                </label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full pl-12 pr-4 py-3 border border-neutral-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                    placeholder="you@example.com"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  {t('auth.password')}
                </label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="w-full pl-12 pr-4 py-3 border border-neutral-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                    placeholder="••••••••"
                  />
                </div>
              </div>

              {/* Remember & Forgot */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="flex items-center min-h-[44px] cursor-pointer">
                  <input 
                    type="checkbox" 
                    className="w-4 h-4 rounded border-neutral-300 text-blue-600 focus:ring-blue-500" 
                  />
                  <span className="ml-2 text-sm text-neutral-600">Remember me</span>
                </label>
                <Link 
                  to="/forgot-password" 
                  className="inline-flex items-center min-h-[44px] text-sm text-blue-600 hover:text-blue-700 font-medium"
                >
                  {t('auth.forgotPassword')}
                </Link>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full min-h-[44px] py-3.5 bg-blue-900 text-white font-semibold rounded-xl hover:bg-blue-800 focus:ring-4 focus:ring-blue-200 transition-all flex items-center justify-center gap-2 disabled:opacity-70"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  <>
                    Sign In
                    <ArrowRight className="w-5 h-5" />
                  </>
                )}
              </button>
            </form>

            {/* Divider */}
            <div className="relative my-8">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-neutral-200"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-4 bg-white text-neutral-500">New to BEFA Press?</span>
              </div>
            </div>

            {/* Register Link */}
            <Link 
              to="/register"
              className="w-full min-h-[44px] py-3 border-2 border-neutral-200 text-neutral-700 font-medium rounded-xl hover:bg-neutral-50 transition-colors flex items-center justify-center"
            >
              Create an Account
            </Link>
          </div>

          {/* Footer */}
          <p className="text-center text-sm text-neutral-400 mt-6">
            By signing in, you agree to our{' '}
            <Link to="/terms" className="text-blue-600 hover:underline">Terms</Link>
            {' '}and{' '}
            <Link to="/privacy" className="text-blue-600 hover:underline">Privacy Policy</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
