import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import dashboardApi from "../../api/dashboardApi";
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import {
  Newspaper,
  BookOpen,
  MessageSquare,
  Users,
  Megaphone,
  TrendingUp,
  Eye,
  AlertCircle,
  ArrowDownRight,
  Clock,
  Activity,
  RefreshCw,
  Check,
  Zap,
} from "lucide-react";

const Dashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const [showToast, setShowToast] = useState(false);
  const [liveConnected, setLiveConnected] = useState(false);

  const fetchData = async (isBackground = false) => {
    try {
      if (!isBackground) setRefreshing(true);
      const [statsData, activityData] = await Promise.all([
        dashboardApi.getStats(),
        dashboardApi.getActivity(),
      ]);
      setStats(statsData);
      setActivities(activityData);
      if (!isBackground) setError(null);

      // Show success toast only on manual refresh
      if (!isBackground) {
        setShowToast(true);
        setTimeout(() => setShowToast(false), 3000);
      }
    } catch (err) {
      console.error("Failed to fetch dashboard data:", err);
      if (!isBackground) setError("Failed to load dashboard data. Please try again.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData();

    // WebSocket Connection
    const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || '';
    const socket = new SockJS(`${apiBaseUrl}/ws`);
    const stompClient = new Client({
        webSocketFactory: () => socket,
        onConnect: () => {
            console.log('Connected to WebSocket');
            setLiveConnected(true);
            
            stompClient.subscribe('/topic/activities', (message) => {
                const newActivity = JSON.parse(message.body);
                setActivities(prev => [newActivity, ...prev]);
                // Also refresh stats silently as activity implies stat change
                fetchData(true);
            });
        },
        onDisconnect: () => {
             setLiveConnected(false);
             console.log('Disconnected');
        },
        // debug: (str) => console.log(str),
    });

    stompClient.activate();

    return () => {
        if (stompClient) stompClient.deactivate();
    };
  }, []);

  const formatTimeAgo = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const seconds = Math.floor((now - date) / 1000);

    if (seconds < 60) return `${seconds}s ago`;
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    return date.toLocaleDateString();
  };

  const handleActivityClick = (activity) => {
      if (!activity.relatedId) return;

      switch(activity.type) {
          case 'NEWS':
              navigate(`/admin/news/edit/${activity.relatedId}`);
              break;
          case 'OPINION':
              navigate(`/admin/opinions/${activity.relatedId}`);
              break;
          case 'USER':
              navigate(`/admin/users`);
              break;
          case 'COMMENT':
               navigate(`/admin/comments`);
               break;
          default:
              break;
      }
  };

  const dashboardStats = stats
    ? [
        {
          name: "Total News",
          value: stats.totalNews.toLocaleString(),
          change: stats.newsChange,
          trend: stats.newsChange.startsWith("+") ? "up" : "down",
          icon: Newspaper,
          color: "blue",
          link: "/admin/news",
        },
        {
          name: "Total Users",
          value: stats.totalUsers.toLocaleString(),
          change: stats.usersChange,
          trend: stats.usersChange.startsWith("+") ? "up" : "down",
          icon: Users,
          color: "indigo",
          link: "/admin/users",
        },
        {
          name: "Total Ads",
          value: stats.activeAds.toLocaleString(),
          change: stats.adsChange,
          trend: stats.adsChange.startsWith("+") ? "up" : "down",
          icon: Megaphone,
          color: "green",
          link: "/admin/ads",
        },
        {
          name: "Page Views",
          value: stats.totalPageViews.toLocaleString(),
          change: stats.viewsChange,
          trend: stats.viewsChange.startsWith("+") ? "up" : "down",
          icon: Eye,
          color: "purple",
          link: "/admin/analytics",
        },
      ]
    : [];

  const pendingItems = stats
    ? [
        {
          label: "Pending News",
          value: stats.pendingNews,
          icon: AlertCircle,
          color: "text-amber-600",
          bg: "bg-amber-100",
          link: "/admin/news",
        },
        {
          label: "Pending Opinions",
          value: stats.pendingOpinions,
          icon: BookOpen,
          color: "text-blue-600",
          bg: "bg-blue-100",
          link: "/admin/opinions",
        },
        {
          label: "Flagged Comments",
          value: stats.flaggedComments,
          icon: MessageSquare,
          color: "text-red-600",
          bg: "bg-red-100",
          link: "/admin/comments",
        },
      ]
    : [];

  if (loading && !stats) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="flex flex-col items-center gap-3">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <p className="text-neutral-500 animate-pulse">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 p-1">
      {/* Welcome Section */}
      <div className="relative overflow-hidden bg-gradient-to-r from-blue-900 to-indigo-900 rounded-2xl p-8 text-white shadow-xl">
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-64 h-64 bg-blue-500/20 rounded-full blur-3xl"></div>

        <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2 text-blue-200">
              <Activity className="w-4 h-4" />
              <span className="text-sm font-medium uppercase tracking-wider">
                Admin Overview
              </span>
            </div>
            <h1 className="font-serif text-4xl font-bold mb-2">Dashboard</h1>
            <p className="text-blue-100 max-w-xl text-lg">
              Welcome back. Here's your daily performance summary and pending
              action items.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 text-sm bg-white/10 backdrop-blur-md px-4 py-2.5 rounded-xl border border-white/10">
              <Clock className="w-4 h-4 text-blue-200" />
              <span>
                {new Date().toLocaleDateString("en-US", {
                  weekday: "short",
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                })}
              </span>
            </div>
            <button
              onClick={() => fetchData(false)}
              disabled={refreshing}
              className="p-2.5 text-blue-100 hover:text-white hover:bg-white/10 bg-white/5 rounded-xl border border-white/10 transition-all active:scale-95"
              title="Refresh Data"
            >
              <RefreshCw
                className={`w-5 h-5 ${refreshing ? "animate-spin" : ""}`}
              />
            </button>
          </div>
        </div>
      </div>

      {showToast && (
        <div className="fixed bottom-6 right-6 bg-green-600 text-white px-4 py-3 rounded-xl shadow-2xl flex items-center gap-3 animate-in fade-in slide-in-from-bottom-4 z-50">
          <div className="bg-white/20 p-1 rounded-full">
            <Check className="w-3 h-3" />
          </div>
          <span className="text-sm font-medium">
            Dashboard updated successfully
          </span>
        </div>
      )}

      {error && (
        <div className="bg-red-50 text-red-600 p-4 rounded-xl border border-red-200 flex items-center gap-3">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <p>{error}</p>
        </div>
      )}

      {/* Key Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {dashboardStats.map((stat) => (
          <div
            key={stat.name}
            onClick={() => navigate(stat.link)}
            className="group bg-white p-6 rounded-2xl shadow-sm border border-neutral-100 hover:shadow-lg hover:border-blue-100 transition-all duration-300 relative overflow-hidden cursor-pointer"
          >
            <div
              className={`absolute top-0 right-0 p-20 bg-${stat.color}-50 rounded-bl-full -mr-10 -mt-10 opacity-0 group-hover:opacity-100 transition-opacity duration-500`}
            ></div>

            <div className="relative z-10">
              <div className="flex items-center justify-between mb-4">
                <div
                  className={`p-3 rounded-xl bg-${stat.color}-50 text-${stat.color}-600 group-hover:scale-110 transition-transform duration-300`}
                >
                  <stat.icon className="w-6 h-6" />
                </div>
                {stat.change && (
                  <span
                    className={`flex items-center text-sm font-medium px-2 py-1 rounded-full ${
                      stat.trend === "up"
                        ? "bg-green-50 text-green-700"
                        : "bg-red-50 text-red-700"
                    }`}
                  >
                    {stat.trend === "up" ? (
                      <TrendingUp className="w-3 h-3 mr-1" />
                    ) : (
                      <ArrowDownRight className="w-3 h-3 mr-1" />
                    )}
                    {stat.change}
                  </span>
                )}
              </div>

              <div>
                <h3 className="text-3xl font-bold text-neutral-900 mb-1">
                  {stat.value}
                </h3>
                <p className="text-neutral-500 text-sm font-medium">
                  {stat.name}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        {/* Left Column: Actions & Traffic */}
        <div className="xl:col-span-2 space-y-8">
          {/* Action Required */}
          <div className="bg-white rounded-2xl shadow-sm border border-neutral-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-serif text-xl font-bold text-neutral-900 flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-amber-500" />
                Action Required
              </h2>
              <span className="px-3 py-1 bg-amber-50 text-amber-700 text-xs font-bold uppercase tracking-wider rounded-full">
                {pendingItems.reduce((acc, item) => acc + item.value, 0)}{" "}
                Pending
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {pendingItems.map((item) => (
                <a
                  href={item.link}
                  key={item.label}
                  className="relative group p-5 rounded-2xl border border-neutral-100 bg-neutral-50/50 hover:bg-white hover:border-neutral-200 hover:shadow-md transition-all duration-300 flex flex-col items-center text-center overflow-hidden"
                >
                  <div
                    className={`absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 ${item.bg.replace("100", "50/30")}`}
                  ></div>

                  <div
                    className={`relative z-10 w-14 h-14 ${item.bg} ${item.color} rounded-2xl flex items-center justify-center mb-3 shadow-sm group-hover:-translate-y-1 transition-transform duration-300`}
                  >
                    <item.icon className="w-7 h-7" />
                  </div>
                  <div className="relative z-10">
                    <p className="text-3xl font-bold text-neutral-900 mb-1">
                      {item.value}
                    </p>
                    <p className="text-neutral-500 text-sm font-medium group-hover:text-neutral-700">
                      {item.label}
                    </p>
                  </div>
                </a>
              ))}
            </div>
          </div>

          {/* Traffic Overview */}
          <div className="bg-white rounded-2xl shadow-sm border border-neutral-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="font-serif text-xl font-bold text-neutral-900">
                  Traffic Trends
                </h2>
                <p className="text-neutral-500 text-sm">
                  Hourly page views over the last 24 hours
                </p>
              </div>
              <div className="flex items-center gap-2 text-sm font-medium text-neutral-600 bg-neutral-50 px-3 py-1 rounded-lg">
                <Eye className="w-4 h-4" />
                <span>
                  {stats?.totalPageViews?.toLocaleString() || 0} Total Views
                </span>
              </div>
            </div>

            <div className="h-48 flex items-end justify-between gap-1.5 pt-4 border-t border-neutral-100 border-dashed">
              {stats?.trafficData && stats.trafficData.length > 0 ? (
                stats.trafficData.map((visits, i) => {
                  const max = Math.max(...stats.trafficData, 1);
                  const height = (visits / max) * 100;
                  return (
                    <div
                      key={i}
                      className="flex-1 flex flex-col justify-end group relative"
                    >
                      <div
                        className="w-full bg-blue-200/70 rounded-t-sm transition-all duration-500 group-hover:bg-blue-600 relative"
                        style={{
                          height: `${visits > 0 ? Math.max(height, 8) : 2}%`,
                        }}
                      ></div>

                      {/* Tooltip */}
                      <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-neutral-900 text-white text-xs font-medium py-1.5 px-3 rounded-lg shadow-xl opacity-0 group-hover:opacity-100 transition-all duration-200 whitespace-nowrap z-20 pointer-events-none transform translate-y-2 group-hover:translate-y-0">
                        <div className="text-center">
                          <span className="block text-gray-400 text-[10px]">
                            {i}:00
                          </span>
                          <span className="font-bold">{visits} visits</span>
                        </div>
                        <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-neutral-900 rotate-45"></div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="w-full h-full flex items-center justify-center text-neutral-400 text-sm bg-neutral-50 rounded-xl border border-neutral-100 border-dashed">
                  No traffic data available
                </div>
              )}
            </div>
            <div className="flex justify-between mt-3 text-xs font-medium text-neutral-400 uppercase tracking-widest">
              <span>00:00</span>
              <span>06:00</span>
              <span>12:00</span>
              <span>18:00</span>
              <span>23:59</span>
            </div>
          </div>
        </div>

        {/* Right Column: Live Activity */}
        <div className="bg-white rounded-2xl shadow-sm border border-neutral-200 flex flex-col h-full">
          <div className="p-6 border-b border-neutral-100 flex items-center justify-between">
            <h2 className="font-serif text-xl font-bold text-neutral-900">
              Live Activity
            </h2>
            <div className={`flex items-center gap-2 ${liveConnected ? 'bg-green-50 text-green-700' : 'bg-neutral-100 text-neutral-500'} px-3 py-1 rounded-full transition-colors duration-500`}>
              <span className="relative flex h-2.5 w-2.5">
                {liveConnected && <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>}
                <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${liveConnected ? 'bg-green-500' : 'bg-neutral-400'}`}></span>
              </span>
              <span className="text-xs font-bold uppercase tracking-wider">
                {liveConnected ? 'Live' : 'Connecting...'}
              </span>
            </div>
          </div>

          <div className="flex-1 p-6 overflow-hidden">
            <div className="space-y-0 relative h-full">
              {/* Timeline decorative line */}
              <div className="absolute left-4 top-2 bottom-2 w-0.5 bg-neutral-100 rounded-full"></div>

              {activities.length > 0 ? (
                activities.slice(0, 8).map((activity) => (
                  <div
                    key={activity.id}
                    className="relative pl-10 pb-8 last:pb-0 group cursor-pointer animate-in fade-in slide-in-from-top-2 duration-500"
                    onClick={() => handleActivityClick(activity)}
                  >
                    {/* Timeline Dot */}
                    <div
                      className={`absolute left-[0.65rem] top-1.5 w-3 h-3 rounded-full border-2 border-white shadow-sm transition-transform duration-300 group-hover:scale-125 z-10
                      ${
                        activity.type === "NEWS"
                          ? "bg-blue-500 ring-4 ring-blue-50"
                          : activity.type === "OPINION"
                            ? "bg-purple-500 ring-4 ring-purple-50"
                            : activity.type === "USER"
                              ? "bg-green-500 ring-4 ring-green-50"
                              : activity.type === "COMMENT"
                                ? "bg-red-500 ring-4 ring-red-50"
                                : "bg-gray-400 ring-4 ring-gray-50"
                      }`}
                    ></div>

                    <div className="bg-neutral-50/50 p-4 rounded-xl border border-neutral-100 group-hover:bg-white group-hover:shadow-md group-hover:border-neutral-200 transition-all duration-300">
                      <p className="text-sm text-neutral-800 font-medium leading-relaxed">
                        {activity.message}
                      </p>
                      <div className="flex items-center gap-3 mt-3">
                        <div className="flex items-center gap-1.5">
                          <div className="w-5 h-5 rounded-full bg-neutral-200 flex items-center justify-center text-[10px] font-bold text-neutral-600">
                            {activity.actor ? activity.actor.charAt(0) : "S"}
                          </div>
                          <span className="text-xs font-medium text-neutral-600">
                            {activity.actor || "System"}
                          </span>
                        </div>
                        <span className="text-neutral-300 text-[10px]">•</span>
                        <span className="text-xs text-neutral-400 flex items-center">
                          <Clock className="w-3 h-3 mr-1" />
                          {formatTimeAgo(activity.createdAt)}
                        </span>
                        
                        {activity.type === "OPINION" && (
                            <span className="ml-auto text-[10px] bg-purple-100 text-purple-700 px-1.5 py-0.5 rounded font-medium">Opinion</span>
                        )}
                        {activity.type === "NEWS" && (
                            <span className="ml-auto text-[10px] bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded font-medium">News</span>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="flex flex-col items-center justify-center h-48 text-neutral-400">
                  <Activity className="w-10 h-10 mb-3 opacity-20" />
                  <span className="text-sm">No recent activity detected</span>
                </div>
              )}
            </div>
          </div>

          <div className="p-4 border-t border-neutral-100 bg-neutral-50/30 rounded-b-2xl">
            <button
              onClick={() => fetchData(false)}
              className="w-full py-2.5 text-sm font-medium text-blue-600 hover:text-white hover:bg-blue-600 rounded-lg transition-colors border border-blue-100 hover:border-blue-600"
            >
              Load More Activity
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
