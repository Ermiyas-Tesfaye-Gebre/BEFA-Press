import { Outlet, NavLink, useNavigate, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Newspaper,
  MessageSquare,
  Users,
  Megaphone,
  FolderOpen,
  BarChart3,
  Settings,
  LogOut,
  Menu,
  X,
  BookOpen,
  ChevronRight,
  Bell,
  Search,
  ExternalLink,
  Share2,
  Cloud,
  ShieldCheck,
} from 'lucide-react';
import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import userAdminApi from '../../api/userAdminApi';
import NotificationDropdown from './NotificationDropdown';

const AdminLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [adminSearchQuery, setAdminSearchQuery] = useState('');
  const [pendingVerifications, setPendingVerifications] = useState(0);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const loadPending = async () => {
      try {
        const res = await userAdminApi.getPendingIntellectualCount();
        setPendingVerifications(res.pendingCount || 0);
      } catch {
        // Ignore if non-admin role (e.g., Editor)
      }
    };
    loadPending();
  }, []);

  const menuItems = [
    { name: 'Dashboard', icon: LayoutDashboard, path: '/admin' },
    { name: 'News', icon: Newspaper, path: '/admin/news' },
    { name: 'Opinions', icon: BookOpen, path: '/admin/opinions' },
    { name: 'Comments', icon: MessageSquare, path: '/admin/comments' },
    { name: 'Users', icon: Users, path: '/admin/users' },
    {
      name: 'ID Reviews',
      icon: ShieldCheck,
      path: '/admin/verifications',
      badge: pendingVerifications,
    },
    { name: 'Ads', icon: Megaphone, path: '/admin/ads' },
    { name: 'Categories', icon: FolderOpen, path: '/admin/categories' },
    { name: 'Analytics', icon: BarChart3, path: '/admin/analytics' },
    { name: 'Social Media', icon: Share2, path: '/admin/social' },
    { name: 'Cloud Storage', icon: Cloud, path: '/admin/cloudinary' },
  ];

  const bottomMenuItems = [
    { name: 'Settings', icon: Settings, path: '/admin/settings' },
  ];

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleAdminSearch = (e) => {
    e.preventDefault();
    if (adminSearchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(adminSearchQuery)}`);
      setAdminSearchQuery('');
    }
  };

  return (
    <div className="flex h-screen bg-neutral-100">
      {/* Sidebar */}
      <aside
        className={`
          fixed inset-y-0 left-0 z-50 bg-gradient-to-b from-neutral-900 to-neutral-950 
          flex flex-col transition-all duration-300 ease-in-out
          lg:relative lg:translate-x-0
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
          ${sidebarCollapsed ? 'lg:w-20' : 'w-64'}
        `}
      >
        {/* Logo Section */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-neutral-800/50 flex-shrink-0">
          <Link to="/admin" className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center flex-shrink-0">
              <span className="font-gothic text-white text-xl">B</span>
            </div>
            {!sidebarCollapsed && (
              <div className="flex flex-col">
                <span className="font-gothic text-xl text-white leading-none tracking-wide">BEFA Press</span>
                <span className="text-xs text-neutral-500 uppercase tracking-wider">Admin Panel</span>
              </div>
            )}
          </Link>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-neutral-400 hover:text-white p-1"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Main Navigation - Scrollable */}
        <nav className="flex-1 overflow-y-auto py-4 px-3">
          <div className="space-y-1">
            {menuItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/admin'}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `group flex items-center ${sidebarCollapsed ? 'justify-center' : ''} px-3 py-2.5 rounded-lg transition-all duration-200 ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30'
                      : 'text-neutral-400 hover:bg-neutral-800 hover:text-white'
                  }`
                }
              >
                <item.icon className={`w-5 h-5 flex-shrink-0 ${sidebarCollapsed ? '' : 'mr-3'}`} />
                {!sidebarCollapsed && (
                  <span className="font-medium flex-1 flex items-center justify-between">
                    <span>{item.name}</span>
                    {item.badge > 0 && (
                      <span className="ml-2 px-2 py-0.5 text-xs font-semibold rounded-full bg-amber-500 text-neutral-950">
                        {item.badge}
                      </span>
                    )}
                  </span>
                )}
              </NavLink>
            ))}
          </div>

          {/* Divider */}
          <div className="my-4 border-t border-neutral-800/50"></div>

          {/* Bottom Menu Items */}
          <div className="space-y-1">
            {bottomMenuItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `group flex items-center ${sidebarCollapsed ? 'justify-center' : ''} px-3 py-2.5 rounded-lg transition-all duration-200 ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30'
                      : 'text-neutral-400 hover:bg-neutral-800 hover:text-white'
                  }`
                }
              >
                <item.icon className={`w-5 h-5 flex-shrink-0 ${sidebarCollapsed ? '' : 'mr-3'}`} />
                {!sidebarCollapsed && (
                  <span className="font-medium flex-1 flex items-center justify-between">
                    <span>{item.name}</span>
                    {item.badge > 0 && (
                      <span className="ml-2 px-2 py-0.5 text-xs font-semibold rounded-full bg-amber-500 text-neutral-950">
                        {item.badge}
                      </span>
                    )}
                  </span>
                )}
              </NavLink>
            ))}
          </div>
        </nav>

        {/* User Section - Fixed at bottom */}
        <div className="flex-shrink-0 p-3 border-t border-neutral-800/50 bg-neutral-900/50">
          {!sidebarCollapsed ? (
            <>
              <div className="flex items-center space-x-3 p-2 rounded-lg bg-neutral-800/50 mb-2">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-700 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-white font-semibold text-sm">
                    {user?.fullName?.charAt(0) || 'A'}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white font-medium text-sm truncate">
                    {user?.fullName || 'Admin'}
                  </p>
                  <p className="text-neutral-500 text-xs truncate">
                    {user?.role?.replace('ROLE_', '') || 'Administrator'}
                  </p>
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="w-full flex items-center justify-center space-x-2 px-3 py-2 text-red-400 hover:text-red-300 hover:bg-red-900/20 rounded-lg transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span className="text-sm font-medium">Sign Out</span>
              </button>
            </>
          ) : (
            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-center p-2 text-red-400 hover:text-red-300 hover:bg-red-900/20 rounded-lg transition-colors"
              title="Sign Out"
            >
              <LogOut className="w-5 h-5" />
            </button>
          )}
        </div>
      </aside>

      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Header Bar */}
        <header className="h-16 bg-white border-b border-neutral-200 flex items-center justify-between px-4 lg:px-6 flex-shrink-0">
          {/* Left Side */}
          <div className="flex items-center space-x-4">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100 rounded-lg"
            >
              <Menu className="w-5 h-5" />
            </button>
            
            {/* Collapse toggle - desktop only */}
            <button
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              className="hidden lg:flex p-2 text-neutral-400 hover:text-neutral-600 hover:bg-neutral-100 rounded-lg"
              title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              <ChevronRight className={`w-5 h-5 transition-transform ${sidebarCollapsed ? '' : 'rotate-180'}`} />
            </button>

            {/* Search */}
            <form onSubmit={handleAdminSearch} className="hidden md:flex items-center">
              <div className="relative flex gap-2">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                  <input
                    type="text"
                    value={adminSearchQuery}
                    onChange={(e) => setAdminSearchQuery(e.target.value)}
                    placeholder="Search..."
                    className="w-64 pl-10 pr-4 py-2 bg-neutral-100 border-0 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                  />
                </div>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Search
                </button>
              </div>
            </form>
          </div>

          {/* Right Side */}
          <div className="flex items-center space-x-3">
            {/* Notifications */}
            <NotificationDropdown />

            {/* View Site Link */}
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center space-x-2 px-4 py-2 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors text-sm font-medium"
            >
              <span>View Site</span>
              <ExternalLink className="w-4 h-4" />
            </a>

            {/* User Avatar - Mobile */}
            <div className="lg:hidden">
              <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-blue-700 rounded-full flex items-center justify-center">
                <span className="text-white font-medium text-sm">
                  {user?.fullName?.charAt(0) || 'A'}
                </span>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content - Scrollable */}
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-neutral-100">
          <div className="p-4 lg:p-6 max-w-full">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
