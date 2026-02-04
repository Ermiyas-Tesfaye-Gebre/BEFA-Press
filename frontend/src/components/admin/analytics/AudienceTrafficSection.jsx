import { useState, useEffect } from 'react';
import { 
  Users, Globe, Smartphone, Monitor, RefreshCw, TrendingUp, TrendingDown,
  Calendar, MapPin
} from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, BarChart, Bar
} from 'recharts';
import { analyticsApi } from '../../../api/analyticsApi';
import dayjs from 'dayjs';

const COLORS = ['#3B82F6', '#6366F1', '#10B981', '#F59E0B'];

const AudienceTrafficSection = ({ period }) => {
  const [loading, setLoading] = useState(true);
  const [overview, setOverview] = useState(null);
  const [trafficSources, setTrafficSources] = useState({});
  const [deviceBreakdown, setDeviceBreakdown] = useState({});
  const [geoData, setGeoData] = useState({});
  const [trafficTrend, setTrafficTrend] = useState([]);

  useEffect(() => {
    fetchData();
  }, [period]);

  const fetchData = async () => {
    setLoading(true);
    try {
      // Calculate date range for trend
      const to = dayjs().format('YYYY-MM-DD');
      const from = dayjs().subtract(period === '24h' ? 1 : period === '30d' ? 30 : 7, 'day').format('YYYY-MM-DD');

      const [overviewRes, sourcesRes, devicesRes, geoRes, trendRes] = await Promise.all([
        analyticsApi.getOverview(period),
        analyticsApi.getTrafficSources(period),
        analyticsApi.getDeviceBreakdown(period),
        analyticsApi.getGeoDistribution(period),
        analyticsApi.getDailyTraffic(from, to)
      ]);
      setOverview(overviewRes.data);
      setTrafficSources(sourcesRes.data || {});
      setDeviceBreakdown(devicesRes.data || {});
      setGeoData(geoRes.data || {});
      setTrafficTrend(trendRes.data || []);
    } catch (err) {
      console.error('Audience stats error:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <RefreshCw className="w-8 h-8 animate-spin text-blue-500" />
      </div>
    );
  }

  const data = overview || {
    totalPageViews: { value: '0', change: '+0%', trend: 'up' },
    avgSessionDuration: { value: '0s', change: '+0%', trend: 'up' },
    bounceRate: { value: '0%', change: '0%', trend: 'up' },
    activeUsersNow: 0
  };

  // Metrics Logic
  const metrics = [
    { 
      label: 'Total Visitors', 
      value: data.totalPageViews?.value || '0', 
      change: data.totalPageViews?.change || '+0%',
      trend: data.totalPageViews?.trend || 'up',
      icon: Users,
      color: 'blue'
    },
    { 
      label: 'Avg. Reading Time', 
      value: data.avgSessionDuration?.value || '0s', 
      change: data.avgSessionDuration?.change || '+0%',
      trend: data.avgSessionDuration?.trend || 'up',
      icon: TrendingUp,
      color: 'green'
    },
    { 
      label: 'Bounce Rate', 
      value: data.bounceRate?.value || '0%', 
      change: data.bounceRate?.change || '0%',
      trend: data.bounceRate?.trend || 'up',
      icon: TrendingDown,
      color: 'orange'
    },
    { 
      label: 'Active Now', 
      value: data.activeUsersNow || 0, 
      change: 'Live',
      trend: 'up',
      icon: Globe,
      color: 'purple',
      live: true
    }
  ];

  // Process Data for Charts
  const deviceData = Object.entries(deviceBreakdown).map(([name, value]) => ({ name, value }));
  
  const geoChartData = Object.entries(geoData)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 5);

  return (
    <div className="space-y-6">
      {/* 1. Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {metrics.map((metric, idx) => (
          <div key={idx} className="bg-white p-6 rounded-2xl border border-neutral-100 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start mb-4">
              <div className={`p-3 rounded-xl bg-${metric.color}-50`}>
                <metric.icon className={`w-5 h-5 text-${metric.color}-600`} />
              </div>
              {metric.live ? (
                <span className="flex items-center gap-1 text-xs font-bold text-green-600 bg-green-50 px-2 py-1 rounded-full">
                  <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                  Live
                </span>
              ) : (
                <span className={`text-xs font-bold px-2 py-1 rounded-full ${
                  metric.trend === 'up' ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'
                }`}>
                  {metric.change}
                </span>
              )}
            </div>
            <p className="text-sm text-neutral-500">{metric.label}</p>
            <p className="text-3xl font-bold text-neutral-900 mt-1">{metric.value}</p>
          </div>
        ))}
      </div>

      {/* 2. Main Traffic Chart */}
      <div className="bg-white p-6 rounded-2xl border border-neutral-100 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-50 rounded-lg text-blue-600">
              <TrendingUp className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-neutral-900">Traffic Overview</h3>
          </div>
        </div>
        <div className="h-[350px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={trafficTrend} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="colorVisits" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <XAxis 
                dataKey="date" 
                tickFormatter={(str) => dayjs(str).format(period === '24h' ? 'HH:mm' : 'MMM D')}
                tick={{ fill: '#9CA3AF', fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis 
                tick={{ fill: '#9CA3AF', fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />
              <CartesianGrid vertical={false} stroke="#E5E7EB" strokeDasharray="3 3" />
              <Tooltip
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                labelStyle={{ fontWeight: 'bold', color: '#1F2937' }}
              />
              <Area 
                type="monotone" 
                dataKey="views" 
                stroke="#3B82F6" 
                strokeWidth={3}
                fillOpacity={1} 
                fill="url(#colorVisits)" 
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 3. Secondary Metrics Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Device Breakdown */}
        <div className="bg-white p-6 rounded-2xl border border-neutral-100 shadow-sm">
           <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-indigo-50 rounded-lg text-indigo-600">
              <Smartphone className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-neutral-900">Device Types</h3>
          </div>
          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={deviceData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {deviceData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend verticalAlign="bottom" height={36} iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Geo Distribution */}
        <div className="bg-white p-6 rounded-2xl border border-neutral-100 shadow-sm">
           <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-green-50 rounded-lg text-green-600">
              <Globe className="w-5 h-5" />
            </div>
             <h3 className="font-bold text-neutral-900">Top Locations</h3>
          </div>
          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={geoChartData} layout="vertical" margin={{ left: 10 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E5E7EB" />
                 <XAxis type="number" hide />
                 <YAxis 
                  dataKey="name" 
                  type="category" 
                  width={80} 
                  tick={{ fill: '#6B7280', fontSize: 13 }} 
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip cursor={{fill: '#F3F4F6'}}/>
                <Bar dataKey="value" fill="#10B981" radius={[0, 4, 4, 0]} barSize={24} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Traffic Sources List */}
        <div className="bg-white p-6 rounded-2xl border border-neutral-100 shadow-sm">
           <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-orange-50 rounded-lg text-orange-600">
              <MapPin className="w-5 h-5" />
            </div>
             <h3 className="font-bold text-neutral-900">Sources</h3>
          </div>
          <div className="space-y-4">
             {Object.entries(trafficSources).map(([source, count], idx) => {
               const total = Object.values(trafficSources).reduce((a,b) => a+b,0);
               const percent = ((count / total) * 100).toFixed(1);
               return (
                <div key={source}>
                  <div className="flex justify-between text-sm mb-1.5">
                    <span className="font-medium text-neutral-700 capitalize">{source.replace('_', ' ').toLowerCase()}</span>
                    <span className="text-neutral-500">{percent}%</span>
                  </div>
                  <div className="h-2 bg-neutral-100 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full ${idx === 0 ? 'bg-blue-500' : 'bg-gray-400'}`} 
                      style={{ width: `${percent}%` }} 
                    />
                  </div>
                </div>
               );
             })}
               {Object.keys(trafficSources).length === 0 && (
              <p className="text-sm text-neutral-400">No data available</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AudienceTrafficSection;
