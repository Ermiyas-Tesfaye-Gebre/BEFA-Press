import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useQuery } from 'react-query';
import { Menu, X, Search, User, LogOut, ChevronDown, Home, BookOpen, PenSquare, Settings, Bookmark, Globe, MessageSquare, Shield } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import categoryApi from '../../api/categoryApi';
import NewsTicker from '../news/NewsTicker';
import LanguageSwitcher from './LanguageSwitcher';
import BrandLogo from './BrandLogo';
import { getLocalizedCategoryName } from '../../utils/categoryI18n';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const { t, i18n } = useTranslation();
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const dropdownRef = useRef(null);
  const profileDropdownRef = useRef(null);
  const searchInputRef = useRef(null);

  // Fetch categories from backend
  const { data: allCategories = [] } = useQuery(
    'navbar-categories',
    categoryApi.getAllCategories,
    { staleTime: 5 * 60 * 1000 }
  );

  // Sort by displayOrder and split into visible (first 6) and dropdown (rest)
  const sortedCategories = [...allCategories].sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));
  const visibleCategories = sortedCategories.slice(0, 6);
  const dropdownCategories = sortedCategories.slice(6);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
      if (profileDropdownRef.current && !profileDropdownRef.current.contains(event.target)) {
        setIsProfileDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Focus search input when opened
  useEffect(() => {
    if (isSearchOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [isSearchOpen]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
      setSearchQuery('');
      setIsSearchOpen(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isActiveLink = (path) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  return (
    <>
      {/* Breaking News Ticker */}
      <NewsTicker />
      
      {/* Main Navigation */}
      <nav className="bg-white border-b border-neutral-200 sticky top-0 z-50 shadow-sm">
        {/* Top Bar - Logo & Actions */}
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            
            {/* Logo */}
            <Link to="/" className="flex items-center group py-1" aria-label="BEFA Press Home">
              <BrandLogo variant="horizontal" theme="light" size="md" />
            </Link>

            {/* Center - Date & Edition */}
            <div className="hidden lg:flex items-center text-sm text-neutral-500">
              <Globe className="w-4 h-4 mr-2" />
              <span className="font-medium">{t('nav.edition')}</span>
              <span className="mx-2">|</span>
              <span>{new Date().toLocaleDateString(i18n.language === 'am' ? 'am-ET-u-ca-ethiopic' : 'en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
            </div>

            {/* Right - Search & Auth */}
            <div className="flex items-center space-x-4">
              <LanguageSwitcher />
              
              {/* Search Button */}
              <button
                onClick={() => setIsSearchOpen(!isSearchOpen)}
                className="p-2 text-neutral-600 hover:text-blue-900 hover:bg-neutral-100 rounded-full transition-colors"
                aria-label={t('nav.search')}
              >
                <Search className="w-5 h-5" />
              </button>

              {/* Auth Buttons */}
              {isAuthenticated ? (
                <div className="relative" ref={profileDropdownRef}>
                  <button
                    onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)}
                    className="flex items-center space-x-2 px-3 py-2 rounded-lg hover:bg-neutral-100 transition-colors"
                  >
                    <div className="w-8 h-8 rounded-full bg-blue-900 flex items-center justify-center">
                      <span className="text-white text-sm font-medium">{user?.fullName?.charAt(0) || 'U'}</span>
                    </div>
                    <ChevronDown className={`w-4 h-4 text-neutral-500 transition-transform ${isProfileDropdownOpen ? 'rotate-180' : ''}`} />
                  </button>

                  {isProfileDropdownOpen && (
                    <div className="absolute top-full right-0 mt-2 w-64 bg-white rounded-lg shadow-xl border border-neutral-200 py-2 z-50">
                      {/* User Info Header */}
                      <div className="px-4 py-3 border-b border-neutral-100">
                        <p className="font-semibold text-neutral-900">{user?.fullName}</p>
                        <p className="text-sm text-neutral-500">{user?.email}</p>
                        {user?.role && (
                          <span className="inline-block mt-2 px-2 py-0.5 text-xs font-medium bg-blue-100 text-blue-800 rounded-full">
                            {user.role.replace('ROLE_', '')}
                          </span>
                        )}
                      </div>

                      {/* Intellectual Menu Items */}
                      {(user?.role === 'ROLE_INTELLECTUAL' || user?.role === 'INTELLECTUAL') && (
                        <div className="py-1 border-b border-neutral-100">
                          <Link
                            to="/contributor-verification"
                            onClick={() => setIsProfileDropdownOpen(false)}
                            className="flex items-center justify-between px-4 py-2.5 text-sm text-neutral-700 hover:bg-blue-50 hover:text-blue-900"
                          >
                            <span className="flex items-center">
                              <Shield className="w-4 h-4 mr-3" />
                              Verification Status
                            </span>
                            {user?.verificationStatus === 'REJECTED' ? (
                              <span className="px-1.5 py-0.5 text-[10px] font-semibold bg-red-100 text-red-700 rounded-full">Action Needed</span>
                            ) : !user?.isVerified ? (
                              <span className="px-1.5 py-0.5 text-[10px] font-semibold bg-amber-100 text-amber-800 rounded-full">Pending</span>
                            ) : (
                              <span className="px-1.5 py-0.5 text-[10px] font-semibold bg-green-100 text-green-700 rounded-full">Verified</span>
                            )}
                          </Link>
                          {user?.isVerified && user?.status === 'ACTIVE' && (
                            <>
                              <Link
                                to="/my-opinions"
                                onClick={() => setIsProfileDropdownOpen(false)}
                                className="flex items-center px-4 py-2.5 text-sm text-neutral-700 hover:bg-blue-50 hover:text-blue-900"
                              >
                                <BookOpen className="w-4 h-4 mr-3" />
                                My Opinions
                              </Link>
                              <Link
                                to="/my-opinions/create"
                                onClick={() => setIsProfileDropdownOpen(false)}
                                className="flex items-center px-4 py-2.5 text-sm text-neutral-700 hover:bg-blue-50 hover:text-blue-900"
                              >
                                <PenSquare className="w-4 h-4 mr-3" />
                                Write New Opinion
                              </Link>
                              <Link
                                to="/chat"
                                onClick={() => setIsProfileDropdownOpen(false)}
                                className="flex items-center px-4 py-2.5 text-sm text-neutral-700 hover:bg-blue-50 hover:text-blue-900"
                              >
                                <MessageSquare className="w-4 h-4 mr-3" />
                                Chat with Admin
                              </Link>
                            </>
                          )}
                        </div>
                      )}

                      {/* Admin Menu Items */}
                      {(user?.role === 'ROLE_ADMIN' || user?.role === 'ROLE_SUPER_ADMIN' || user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN') && (
                        <div className="py-1 border-b border-neutral-100">
                          <Link
                            to="/admin"
                            onClick={() => setIsProfileDropdownOpen(false)}
                            className="flex items-center px-4 py-2.5 text-sm text-neutral-700 hover:bg-blue-50 hover:text-blue-900"
                          >
                            <Settings className="w-4 h-4 mr-3" />
                            Admin Dashboard
                          </Link>
                        </div>
                      )}

                      {/* Common Menu Items */}
                      <div className="py-1">
                        <Link
                          to="/profile"
                          onClick={() => setIsProfileDropdownOpen(false)}
                          className="flex items-center px-4 py-2.5 text-sm text-neutral-700 hover:bg-blue-50 hover:text-blue-900"
                        >
                          <User className="w-4 h-4 mr-3" />
                          My Profile
                        </Link>
                        <Link
                          to="/bookmarks"
                          onClick={() => setIsProfileDropdownOpen(false)}
                          className="flex items-center px-4 py-2.5 text-sm text-neutral-700 hover:bg-blue-50 hover:text-blue-900"
                        >
                          <Bookmark className="w-4 h-4 mr-3" />
                          Bookmarks
                        </Link>
                      </div>

                      {/* Logout */}
                      <div className="pt-1 border-t border-neutral-100">
                        <button
                          onClick={() => {
                            setIsProfileDropdownOpen(false);
                            handleLogout();
                          }}
                          className="flex items-center w-full px-4 py-2.5 text-sm text-red-600 hover:bg-red-50"
                        >
                          <LogOut className="w-4 h-4 mr-3" />
                          Sign Out
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="hidden sm:flex items-center space-x-2">
                  <Link 
                    to="/login" 
                    className="px-4 py-2 text-sm font-medium text-neutral-700 hover:text-blue-900 transition-colors"
                  >
                    Sign in
                  </Link>
                  <Link 
                    to="/register" 
                    className="px-4 py-2 text-sm font-medium bg-blue-900 text-white rounded-lg hover:bg-blue-800 transition-colors"
                  >
                    Subscribe
                  </Link>
                </div>
              )}

              {/* Mobile Menu Button */}
              <button
                onClick={() => setIsOpen(!isOpen)}
                className="lg:hidden p-2 text-neutral-600 hover:text-blue-900 hover:bg-neutral-100 rounded-lg"
              >
                {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Categories Navigation Bar */}
        <div className="hidden lg:block bg-blue-900 text-white">
          <div className="max-w-7xl mx-auto px-4">
            <div className="flex items-center justify-between">
              {/* Category Links */}
              <div className="flex items-center">
                <Link
                  to="/"
                  className={`px-4 py-3 text-sm font-medium tracking-wide uppercase hover:bg-blue-800 transition-colors ${isActiveLink('/') && location.pathname === '/' ? 'bg-blue-800' : ''}`}
                >
                  {t('nav.home')}
                </Link>
                
                {visibleCategories.map((cat) => (
                  <Link
                    key={cat.id}
                    to={`/category/${cat.slug}`}
                    className={`px-4 py-3 text-sm font-medium tracking-wide uppercase hover:bg-blue-800 transition-colors ${isActiveLink(`/category/${cat.slug}`) ? 'bg-blue-800' : ''}`}
                  >
                    {getLocalizedCategoryName(cat, cat.slug, t, i18n.language)}
                  </Link>
                ))}

                {/* More Categories Dropdown */}
                {dropdownCategories.length > 0 && (
                  <div className="relative" ref={dropdownRef}>
                    <button
                      onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                      className="flex items-center px-4 py-3 text-sm font-medium tracking-wide uppercase hover:bg-blue-800 transition-colors"
                    >
                      {t('nav.more')}
                      <ChevronDown className={`w-4 h-4 ml-1 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} />
                    </button>
                    
                    {isDropdownOpen && (
                      <div className="absolute top-full left-0 mt-0 w-48 bg-white rounded-b-lg shadow-lg border border-neutral-200 py-2 z-50">
                        {dropdownCategories.map((cat) => (
                          <Link
                            key={cat.id}
                            to={`/category/${cat.slug}`}
                            onClick={() => setIsDropdownOpen(false)}
                            className="block px-4 py-2.5 text-sm text-neutral-700 hover:bg-blue-50 hover:text-blue-900"
                          >
                            {getLocalizedCategoryName(cat, cat.slug, t, i18n.language)}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Opinions Link */}
              <Link
                to="/opinions"
                className={`px-4 py-3 text-sm font-medium tracking-wide uppercase hover:bg-blue-800 transition-colors border-l border-blue-800 ${isActiveLink('/opinions') ? 'bg-blue-800' : ''}`}
              >
                {t('nav.opinions')}
              </Link>
            </div>
          </div>
        </div>

        {/* Search Overlay */}
        {isSearchOpen && (
          <div className="absolute top-full left-0 right-0 bg-white border-b border-neutral-200 shadow-lg p-4 z-40">
            <form onSubmit={handleSearch} className="max-w-2xl mx-auto">
              <div className="relative flex gap-2">
                <div className="relative flex-1">
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search for news, topics, people..."
                    className="w-full pl-12 pr-4 py-3 text-lg border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" />
                </div>
                <button
                  type="submit"
                  className="px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Search
                </button>
                <button
                  type="button"
                  onClick={() => setIsSearchOpen(false)}
                  className="p-3 text-neutral-400 hover:text-neutral-600 border border-neutral-300 rounded-lg"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Mobile Menu */}
        {isOpen && (
          <div className="lg:hidden bg-white border-t border-neutral-200">
            <div className="px-4 py-4 space-y-1">
              {/* Mobile Search */}
              <form onSubmit={handleSearch} className="mb-4">
                <div className="relative">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search news..."
                    className="w-full pl-10 pr-4 py-3 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" />
                </div>
              </form>

              {/* Mobile Links */}
              <Link
                to="/"
                onClick={() => setIsOpen(false)}
                className="flex items-center px-4 py-3 text-neutral-900 font-medium hover:bg-neutral-50 rounded-lg"
              >
                <Home className="w-5 h-5 mr-3 text-blue-900" />
                {t('nav.home')}
              </Link>

              {sortedCategories.map((cat) => (
                <Link
                  key={cat.id}
                  to={`/category/${cat.slug}`}
                  onClick={() => setIsOpen(false)}
                  className="block px-4 py-3 text-neutral-700 hover:bg-neutral-50 rounded-lg"
                >
                  {getLocalizedCategoryName(cat, cat.slug, t, i18n.language)}
                </Link>
              ))}

              <Link
                to="/opinions"
                onClick={() => setIsOpen(false)}
                className="block px-4 py-3 text-neutral-700 hover:bg-neutral-50 rounded-lg border-t border-neutral-200 mt-2 pt-4"
              >
                {t('nav.opinions')}
              </Link>

              {/* Mobile Auth */}
              {!isAuthenticated && (
                <div className="mt-4 pt-4 border-t border-neutral-200 flex space-x-2">
                  <Link 
                    to="/login" 
                    onClick={() => setIsOpen(false)}
                    className="flex-1 py-3 text-center font-medium text-neutral-700 border border-neutral-300 rounded-lg hover:bg-neutral-50"
                  >
                    Sign in
                  </Link>
                  <Link 
                    to="/register" 
                    onClick={() => setIsOpen(false)}
                    className="flex-1 py-3 text-center font-medium text-white bg-blue-900 rounded-lg hover:bg-blue-800"
                  >
                    Subscribe
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </nav>
    </>
  );
};

export default Navbar;
