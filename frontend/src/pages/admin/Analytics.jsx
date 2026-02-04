import { useState, useEffect } from 'react';
import { 
  BarChart3, Users, FileText, DollarSign, RefreshCw, Globe 
} from 'lucide-react';
import { analyticsApi } from '../../api/analyticsApi';
import { 
  ContentPerformanceSection, 
  AudienceTrafficSection, 
  EditorialStatsSection, 
  MonetizationSection 
} from '../../components/admin/analytics';

const Analytics = () => {
  const [activeTab, setActiveTab] = useState('content');
  const [period, setPeriod] = useState('7d');
  const [loading, setLoading] = useState(false);
  const [liveUsers, setLiveUsers] = useState(0);

  // Fetch live users on mount
  useEffect(() => {
    const fetchLiveUsers = async () => {
      try {
        const res = await analyticsApi.getRealtimeUsers();
        setLiveUsers(res.data?.activeUsers || 0);
      } catch (err) {
        console.error('Live users error:', err);
      }
    };
    fetchLiveUsers();
    const interval = setInterval(fetchLiveUsers, 30000); // Refresh every 30s
    return () => clearInterval(interval);
  }, []);

  const tabs = [
    { id: 'content', label: 'Content', icon: FileText, color: 'blue' },
    { id: 'audience', label: 'Audience & Traffic', icon: Users, color: 'green' },
    { id: 'editorial', label: 'Editorial', icon: BarChart3, color: 'indigo' },
    { id: 'monetization', label: 'Monetization', icon: DollarSign, color: 'purple' }
  ];

  return (
    <div className="space-y-8 p-1">
      {/* Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div>
          <h1 className="font-display font-bold text-3xl text-neutral-900 tracking-tight">
            Analytics Dashboard
          </h1>
          <p className="text-neutral-500 mt-1">
            Comprehensive performance metrics and insights
          </p>
        </div>
        
        <div className="flex gap-3 items-center">
          {/* Period Selector */}
          <div className="flex bg-white border border-neutral-200 rounded-xl p-1 shadow-sm">
            {['24h', '7d', '30d'].map((p) => (
              <button
                key={p}
                onClick={() => setPeriod(p)}
                className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-200 ${
                  period === p 
                    ? 'bg-blue-500 text-white shadow-sm' 
                    : 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-50'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
          
          {/* Refresh Button */}
          <button 
            onClick={() => window.location.reload()}
            disabled={loading}
            className="p-2.5 bg-white border border-neutral-200 text-neutral-600 hover:text-blue-600 hover:border-blue-200 hover:bg-blue-50 rounded-xl transition-all"
            title="Refresh Data"
          >
            <RefreshCw className={`h-5 w-5 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Live Users Banner */}
      <div className="relative overflow-hidden bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 rounded-3xl p-6 text-white shadow-xl">
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 bg-white/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 bg-black/10 rounded-full blur-3xl" />
        
        <div className="relative z-10 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-white" />
              </span>
              <p className="text-blue-100 text-sm font-bold uppercase tracking-wider">Live Active Users</p>
            </div>
            <p className="text-5xl font-black tracking-tighter">{liveUsers}</p>
          </div>
          <div className="p-4 bg-white/10 rounded-2xl backdrop-blur-sm border border-white/10">
            <Globe className="w-12 h-12 text-white/80" />
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="bg-white rounded-2xl border border-neutral-100 shadow-sm p-2">
        <div className="flex flex-wrap gap-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold transition-all duration-200 ${
                activeTab === tab.id
                  ? `bg-${tab.color}-50 text-${tab.color}-700 border border-${tab.color}-200`
                  : 'text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900'
              }`}
            >
              <tab.icon className={`w-4 h-4 ${activeTab === tab.id ? `text-${tab.color}-600` : ''}`} />
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      <div className="min-h-[500px]">
        {activeTab === 'content' && <ContentPerformanceSection period={period} />}
        {activeTab === 'audience' && <AudienceTrafficSection period={period} />}
        {activeTab === 'editorial' && <EditorialStatsSection />}
        {activeTab === 'monetization' && <MonetizationSection />}
      </div>
    </div>
  );
};

export default Analytics;
