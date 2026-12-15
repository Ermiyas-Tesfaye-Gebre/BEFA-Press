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
  const [isMobileMoreOpen, setIsMobileMoreOpen] = useState(false);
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

  // Close overlays on navigation
  useEffect(() => {
    setIsOpen(false);
    setIsDropdownOpen(false);
    setIsMobileMoreOpen(false);
    setIsProfileDropdownOpen(false);
    setIsSearchOpen(false);
  }, [location.pathname, location.search]);

  // Escape key close & body scroll lock while mobile drawer is open
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
        setIsSearchOpen(false);
        setIsDropdownOpen(false);
        setIsProfileDropdownOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = isOpen ? 'hidden' : '';
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen]);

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
        <div className="max-w-7xl mx-auto px-3 sm:px-4">
          <div className="flex items-center justify-between h-16 gap-2">
            
            {/* Logo */}
            <Link to="/" className="flex items-center group py-1 min-w-0 flex-shrink" aria-label="BEFA Press Home">
              <div className="sm:hidden">
                <BrandLogo variant="horizontal" theme="light" size="sm" />
              </div>
              <div className="hidden sm:block">
                <BrandLogo variant="horizontal" theme="light" size="md" />
              </div>
            </Link>

            {/* Center - Date & Edition */}
            <div className="hidden xl:flex items-center text-sm text-neutral-500 whitespace-nowrap">
              <Globe className="w-4 h-4 mr-2 flex-shrink-0" />
              <span className="font-medium">{t('nav.edition')}</span>
              <span className="mx-2">|</span>
              <span>{new Date().toLocaleDateString(i18n.language === 'am' ? 'am-ET-u-ca-ethiopic' : 'en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
            </div>

            {/* Right - Search & Auth */}
            <div className="flex items-center gap-1 sm:gap-2.5 flex-shrink-0">
              <LanguageSwitcher />
              
              {/* Search Button */}
              <button
                type="button"
                onClick={() => setIsSearchOpen(!isSearchOpen)}
                className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center text-neutral-600 hover:text-blue-900 hover:bg-neutral-100 active:scale-95 rounded-full transition-all"
                aria-label={t('nav.search', 'Search articles')}
              >
                <Search className="w-5 h-5" />
              </button>

              {/* Auth Buttons */}
              {isAuthenticated ? (
                <div className="relative" ref={profileDropdownRef}>
                  <button
                    type="button"
                    onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)}
                    className="min-h-[44px] flex items-center space-x-1.5 sm:space-x-2 px-2 sm:px-3 py-1.5 rounded-lg hover:bg-neutral-100 transition-colors"
                    aria-label={t('nav.profile', 'My Profile')}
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
                <div className="hidden sm:flex items-center gap-2">
                  <Link 
                    to="/login" 
                    className="inline-flex items-center min-h-[44px] px-3.5 py-2 text-sm font-medium text-neutral-700 hover:text-blue-900 rounded-lg hover:bg-neutral-100 transition-colors whitespace-nowrap"
                  >
                    {t('nav.login', 'Sign in')}
                  </Link>
                  <Link 
                    to="/register" 
                    className="inline-flex items-center min-h-[44px] px-4 py-2 text-sm font-medium bg-blue-900 text-white rounded-lg hover:bg-blue-800 active:scale-[0.98] transition-all whitespace-nowrap shadow-sm"
                  >
                    {t('nav.subscribe', 'Subscribe')}
                  </Link>
                </div>
              )}

              {/* Mobile Menu Button */}
              <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                className="lg:hidden min-w-[44px] min-h-[44px] inline-flex items-center justify-center text-neutral-600 hover:text-blue-900 hover:bg-neutral-100 active:scale-95 rounded-lg transition-all"
                aria-label={isOpen ? t('nav.close', 'Close') : t('nav.menu', 'Menu')}
                aria-expanded={isOpen}
              >
                {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Desktop Categories Navigation Bar */}
        <div className="hidden lg:block bg-blue-900 text-white">
          <div className="max-w-7xl mx-auto px-4">
            <div className="flex items-center justify-between gap-2">
              {/* Category Links */}
              <div className="flex items-center flex-wrap">
                <Link
                  to="/"
                  className={`px-3 xl:px-4 py-3 text-xs xl:text-sm font-medium tracking-wide uppercase whitespace-nowrap hover:bg-blue-800 transition-colors border-b-2 ${isActiveLink('/') && location.pathname === '/' ? 'bg-blue-800 border-amber-400' : 'border-transparent'}`}
                >
                  {t('nav.home')}
                </Link>
                
                {visibleCategories.map((cat) => (
                  <Link
                    key={cat.id}
                    to={`/category/${cat.slug}`}
                    className={`px-3 xl:px-4 py-3 text-xs xl:text-sm font-medium tracking-wide uppercase whitespace-nowrap hover:bg-blue-800 transition-colors border-b-2 ${isActiveLink(`/category/${cat.slug}`) ? 'bg-blue-800 border-amber-400' : 'border-transparent'}`}
                  >
                    {getLocalizedCategoryName(cat, cat.slug, t, i18n.language)}
                  </Link>
                ))}

                {/* More Categories Dropdown */}
                {dropdownCategories.length > 0 && (
                  <div className="relative" ref={dropdownRef}>
                    <button
                      type="button"
                      onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                      aria-expanded={isDropdownOpen}
                      className="flex items-center px-3 xl:px-4 py-3 text-xs xl:text-sm font-medium tracking-wide uppercase whitespace-nowrap hover:bg-blue-800 transition-colors border-b-2 border-transparent"
                    >
                      {t('nav.more')}
                      <ChevronDown className={`w-4 h-4 ml-1 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} />
                    </button>

                    {isDropdownOpen && (
                      <div className="absolute top-full left-0 mt-0 w-56 bg-white rounded-b-lg shadow-xl border border-neutral-200 py-2 z-50 animate-fade-in">
                        {dropdownCategories.map((cat) => (
                          <Link
                            key={cat.id}
                            to={`/category/${cat.slug}`}
                            onClick={() => setIsDropdownOpen(false)}
                            className={`flex items-center min-h-[44px] px-4 py-2.5 text-sm transition-colors ${isActiveLink(`/category/${cat.slug}`) ? 'bg-blue-50 text-blue-900 font-semibold' : 'text-neutral-700 hover:bg-blue-50 hover:text-blue-900'}`}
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
                className={`px-3 xl:px-4 py-3 text-xs xl:text-sm font-medium tracking-wide uppercase whitespace-nowrap hover:bg-blue-800 transition-colors border-l border-blue-800 border-b-2 ${isActiveLink('/opinions') ? 'bg-blue-800 border-b-amber-400' : 'border-b-transparent'}`}
              >
                {t('nav.opinions')}
              </Link>
            </div>
          </div>
        </div>

        {/* Mobile & Tablet Touch-Friendly Category Strip */}
        <div className="lg:hidden bg-blue-900 text-white border-t border-blue-800/80">
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar px-3 py-1">
            <Link
              to="/"
              className={`inline-flex items-center min-h-[44px] px-3 py-1.5 rounded-md text-xs font-semibold tracking-wide uppercase whitespace-nowrap transition-colors ${
                isActiveLink('/') && location.pathname === '/'
                  ? 'bg-white text-blue-900 shadow-sm'
                  : 'text-blue-100 hover:bg-blue-800 hover:text-white'
              }`}
            >
              {t('nav.home')}
            </Link>
            {sortedCategories.map((cat) => (
              <Link
                key={cat.id}
                to={`/category/${cat.slug}`}
                className={`inline-flex items-center min-h-[44px] px-3 py-1.5 rounded-md text-xs font-semibold tracking-wide uppercase whitespace-nowrap transition-colors ${
                  isActiveLink(`/category/${cat.slug}`)
                    ? 'bg-white text-blue-900 shadow-sm'
                    : 'text-blue-100 hover:bg-blue-800 hover:text-white'
                }`}
              >
                {getLocalizedCategoryName(cat, cat.slug, t, i18n.language)}
              </Link>
            ))}
            <Link
              to="/opinions"
              className={`inline-flex items-center min-h-[44px] px-3 py-1.5 rounded-md text-xs font-semibold tracking-wide uppercase whitespace-nowrap transition-colors border-l border-blue-800 ml-1 pl-3 ${
                isActiveLink('/opinions')
                  ? 'bg-amber-400 text-blue-950 shadow-sm'
                  : 'text-amber-200 hover:bg-blue-800 hover:text-white'
              }`}
            >
              {t('nav.opinions')}
            </Link>
          </div>
        </div>

        {/* Search Overlay */}
        {isSearchOpen && (
          <div className="absolute top-full left-0 right-0 bg-white border-b border-neutral-200 shadow-lg p-3 sm:p-4 z-40 animate-slide-down">
            <form onSubmit={handleSearch} className="max-w-2xl mx-auto">
              <div className="relative flex gap-2">
                <div className="relative flex-1 min-w-0">
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t('nav.searchPlaceholder', 'Search news, topics, people...')}
                    className="w-full min-h-[44px] pl-11 pr-4 py-2.5 text-base sm:text-lg border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" />
                </div>
                <button
                  type="submit"
                  className="min-h-[44px] px-4 sm:px-6 py-2.5 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap"
                >
                  {t('nav.search', 'Search')}
                </button>
                <button
                  type="button"
                  onClick={() => setIsSearchOpen(false)}
                  className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center text-neutral-400 hover:text-neutral-600 border border-neutral-300 rounded-lg"
                  aria-label={t('nav.close', 'Close')}
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Mobile Slide-Over Drawer */}
        {isOpen && (
          <div className="lg:hidden fixed inset-0 z-[60]">
            {/* Backdrop */}
            <div
              className="fixed inset-0 bg-neutral-950/60 backdrop-blur-[2px] animate-fade-in"
              onClick={() => setIsOpen(false)}
              aria-hidden="true"
            />

            {/* Drawer Panel */}
            <div
              role="dialog"
              aria-modal="true"
              aria-label={t('nav.menu', 'Navigation menu')}
              className="fixed inset-y-0 right-0 w-[86vw] max-w-sm bg-white shadow-2xl flex flex-col overflow-hidden"
            >
              {/* Drawer Header */}
              <div className="flex items-center justify-between px-4 py-3 border-b border-neutral-200 bg-neutral-50">
                <BrandLogo variant="horizontal" theme="light" size="sm" />
                <div className="flex items-center gap-1.5">
                  <LanguageSwitcher />
                  <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-lg text-neutral-600 hover:bg-neutral-200 transition-colors"
                    aria-label={t('nav.close', 'Close')}
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>
              </div>

              {/* Scrollable Drawer Body */}
              <div className="flex-1 overflow-y-auto px-4 py-4 space-y-1.5">
                {/* Mobile Search */}
                <form onSubmit={handleSearch} className="mb-3">
                  <div className="relative">
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder={t('nav.searchPlaceholder', 'Search news...')}
                      className="w-full min-h-[44px] pl-10 pr-4 py-2.5 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-base"
                    />
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" />
                  </div>
                </form>

                {/* Primary Links */}
                <Link
                  to="/"
                  onClick={() => setIsOpen(false)}
                  className={`flex items-center min-h-[44px] px-3.5 py-2.5 font-medium rounded-lg transition-colors ${
                    isActiveLink('/') && location.pathname === '/'
                      ? 'bg-blue-50 text-blue-900 font-semibold'
                      : 'text-neutral-900 hover:bg-neutral-100'
                  }`}
                >
                  <Home className="w-5 h-5 mr-3 text-blue-900" />
                  {t('nav.home')}
                </Link>

                <div className="pt-1">
                  <p className="px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-neutral-400">
                    {t('nav.categories', 'Categories')}
                  </p>
                  {visibleCategories.map((cat) => (
                    <Link
                      key={cat.id}
                      to={`/category/${cat.slug}`}
                      onClick={() => setIsOpen(false)}
                      className={`flex items-center min-h-[44px] px-3.5 py-2.5 rounded-lg transition-colors ${
                        isActiveLink(`/category/${cat.slug}`)
                          ? 'bg-blue-50 text-blue-900 font-semibold'
                          : 'text-neutral-700 hover:bg-neutral-100'
                      }`}
                    >
                      {getLocalizedCategoryName(cat, cat.slug, t, i18n.language)}
                    </Link>
                  ))}

                  {/* Expandable More Categories inside Drawer */}
                  {dropdownCategories.length > 0 && (
                    <div className="mt-1">
                      <button
                        type="button"
                        onClick={() => setIsMobileMoreOpen(!isMobileMoreOpen)}
                        aria-expanded={isMobileMoreOpen}
                        className="w-full flex items-center justify-between min-h-[44px] px-3.5 py-2.5 rounded-lg text-neutral-800 font-medium hover:bg-neutral-100 transition-colors"
                      >
                        <span>{t('nav.more')}</span>
                        <ChevronDown className={`w-4 h-4 text-neutral-500 transition-transform ${isMobileMoreOpen ? 'rotate-180' : ''}`} />
                      </button>
                      {isMobileMoreOpen && (
                        <div className="pl-3 mt-1 space-y-1 border-l-2 border-blue-200 ml-3.5">
                          {dropdownCategories.map((cat) => (
                            <Link
                              key={cat.id}
                              to={`/category/${cat.slug}`}
                              onClick={() => setIsOpen(false)}
                              className={`flex items-center min-h-[44px] px-3 py-2 rounded-lg text-sm transition-colors ${
                                isActiveLink(`/category/${cat.slug}`)
                                  ? 'bg-blue-50 text-blue-900 font-semibold'
                                  : 'text-neutral-600 hover:bg-neutral-100'
                              }`}
                            >
                              {getLocalizedCategoryName(cat, cat.slug, t, i18n.language)}
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div className="pt-2 border-t border-neutral-200">
                  <Link
                    to="/opinions"
                    onClick={() => setIsOpen(false)}
                    className={`flex items-center min-h-[44px] px-3.5 py-2.5 rounded-lg font-medium transition-colors ${
                      isActiveLink('/opinions')
                        ? 'bg-amber-50 text-amber-900 font-semibold'
                        : 'text-neutral-800 hover:bg-neutral-100'
                    }`}
                  >
                    <BookOpen className="w-5 h-5 mr-3 text-amber-600" />
                    {t('nav.opinions')}
                  </Link>
                </div>
              </div>

              {/* Drawer Footer - Auth Actions */}
              {!isAuthenticated && (
                <div className="p-4 border-t border-neutral-200 bg-neutral-50 grid grid-cols-2 gap-2.5">
                  <Link 
                    to="/login" 
                    onClick={() => setIsOpen(false)}
                    className="inline-flex items-center justify-center min-h-[44px] px-3 py-2.5 text-center font-medium text-neutral-700 bg-white border border-neutral-300 rounded-lg hover:bg-neutral-100 transition-colors"
                  >
                    {t('nav.login', 'Sign in')}
                  </Link>
                  <Link 
                    to="/register" 
                    onClick={() => setIsOpen(false)}
                    className="inline-flex items-center justify-center min-h-[44px] px-3 py-2.5 text-center font-medium text-white bg-blue-900 rounded-lg hover:bg-blue-800 transition-colors"
                  >
                    {t('nav.subscribe', 'Subscribe')}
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
