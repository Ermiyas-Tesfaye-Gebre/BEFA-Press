import { useState, useEffect } from 'react';
import { 
  FileText, PenTool, BarChart3, Share2, TrendingUp, RefreshCw, PieChart as PieIcon
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';
import { analyticsApi } from '../../../api/analyticsApi';

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'];

const ContentPerformanceSection = ({ period }) => {
  const [loading, setLoading] = useState(true);
  const [contentStats, setContentStats] = useState(null);
  const [topArticles, setTopArticles] = useState([]);
  const [mostShared, setMostShared] = useState({});

  useEffect(() => {
    fetchData();
    const interval = setInterval(() => fetchData(true), 5000);
    return () => clearInterval(interval);
  }, [period]);

  const fetchData = async (isBackground = false) => {
    if (!isBackground) setLoading(true);
    try {
      const [statsRes, articlesRes, sharedRes] = await Promise.all([
        analyticsApi.getContentStats(),
        analyticsApi.getTopArticles(10, period),
        analyticsApi.getMostSharedArticles(period)
      ]);
      setContentStats(statsRes.data);
      setTopArticles(articlesRes.data || []);
      setMostShared(sharedRes.data || {});
    } catch (err) {
      console.error('Content stats error:', err);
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

  const stats = contentStats || {
    newsPublishedToday: 0,
    newsPublishedThisWeek: 0,
    newsPublishedThisMonth: 0,
    opinionsPublishedToday: 0,
    opinionsPublishedThisWeek: 0,
    opinionsPublishedThisMonth: 0,
    newsByCategory: {},
    opinionsByCategory: {},
    contentByLanguage: {}
  };

  // Prepare Chart Data
  const categoryData = Object.entries(stats.newsByCategory || {}).map(([name, value]) => ({
    name, value
  })).sort((a, b) => b.value - a.value).slice(0, 7);

  const languageData = Object.entries(stats.contentByLanguage || {}).map(([name, value]) => ({
    name, value
  }));

  return (
    <div className="space-y-6">
      {/* 1. Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* News Card */}
        <div className="bg-white p-6 rounded-2xl border border-neutral-100 shadow-sm relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <FileText className="w-24 h-24 text-blue-600" />
          </div>
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2.5 bg-blue-50 rounded-xl text-blue-600">
                <FileText className="w-5 h-5" />
              </div>
              <h3 className="font-semibold text-neutral-900">News Content</h3>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div>
                <p className="text-2xl font-bold text-neutral-900">{stats.newsPublishedToday}</p>
                <p className="text-xs text-neutral-500 font-medium uppercase tracking-wide mt-1">Today</p>
              </div>
              <div className="border-l border-neutral-100 pl-4">
                <p className="text-2xl font-bold text-neutral-900">{stats.newsPublishedThisWeek}</p>
                <p className="text-xs text-neutral-500 font-medium uppercase tracking-wide mt-1">Week</p>
              </div>
              <div className="border-l border-neutral-100 pl-4">
                <p className="text-2xl font-bold text-neutral-900">{stats.newsPublishedThisMonth}</p>
                <p className="text-xs text-neutral-500 font-medium uppercase tracking-wide mt-1">Month</p>
              </div>
            </div>
          </div>
        </div>

        {/* Opinions Card */}
        <div className="bg-white p-6 rounded-2xl border border-neutral-100 shadow-sm relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <PenTool className="w-24 h-24 text-indigo-600" />
          </div>
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2.5 bg-indigo-50 rounded-xl text-indigo-600">
                <PenTool className="w-5 h-5" />
              </div>
              <h3 className="font-semibold text-neutral-900">Opinion Pieces</h3>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div>
                <p className="text-2xl font-bold text-neutral-900">{stats.opinionsPublishedToday}</p>
                <p className="text-xs text-neutral-500 font-medium uppercase tracking-wide mt-1">Today</p>
              </div>
              <div className="border-l border-neutral-100 pl-4">
                <p className="text-2xl font-bold text-neutral-900">{stats.opinionsPublishedThisWeek}</p>
                <p className="text-xs text-neutral-500 font-medium uppercase tracking-wide mt-1">Week</p>
              </div>
              <div className="border-l border-neutral-100 pl-4">
                <p className="text-2xl font-bold text-neutral-900">{stats.opinionsPublishedThisMonth}</p>
                <p className="text-xs text-neutral-500 font-medium uppercase tracking-wide mt-1">Month</p>
              </div>
            </div>
          </div>
        </div>

        {/* Total Reach */}
        <div className="bg-gradient-to-br from-violet-600 to-indigo-700 p-6 rounded-2xl text-white shadow-lg relative overflow-hidden">
          <div className="absolute top-0 right-0 -mr-10 -mt-10 w-40 h-40 bg-white/10 rounded-full blur-3xl"></div>
          <div className="relative z-10 h-full flex flex-col justify-between">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-white/20 rounded-xl backdrop-blur-sm">
                <TrendingUp className="w-5 h-5 text-white" />
              </div>
              <h3 className="font-semibold text-white/90">Articles Read</h3>
            </div>
            <div>
              <p className="text-4xl font-black tracking-tight mb-1">
                {topArticles.reduce((acc, curr) => acc + (curr.views || 0), 0).toLocaleString()}
              </p>
              <p className="text-sm text-blue-100">Total views across top content</p>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Category Chart */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-neutral-100 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-neutral-900 flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-blue-500" />
              News by Category
            </h3>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryData} layout="vertical" margin={{ left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E5E7EB" />
                <XAxis type="number" hide />
                <YAxis 
                  dataKey="name" 
                  type="category" 
                  width={100} 
                  tick={{ fill: '#6B7280', fontSize: 13 }} 
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip 
                  cursor={{ fill: '#F3F4F6' }}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Bar 
                  dataKey="value" 
                  fill="#3B82F6" 
                  radius={[0, 4, 4, 0]} 
                  barSize={32} 
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Language Chart */}
        <div className="bg-white p-6 rounded-2xl border border-neutral-100 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-neutral-900 flex items-center gap-2">
              <PieIcon className="w-5 h-5 text-green-500" />
              Language Dist.
            </h3>
          </div>
          <div className="h-[300px] w-full relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={languageData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {languageData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Legend verticalAlign="bottom" height={36} />
              </PieChart>
            </ResponsiveContainer>
             {/* Center Text */}
             <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 -mt-6 text-center">
                <p className="text-3xl font-bold text-neutral-900">
                  {languageData.reduce((acc, curr) => acc + curr.value, 0)}
                </p>
                <p className="text-xs text-neutral-500 uppercase font-medium">Articles</p>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Detailed Lists Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Most Read Articles */}
        <div className="bg-white p-6 rounded-2xl border border-neutral-100 shadow-sm">
          <div className="flex items-center gap-2 mb-6">
            <div className="p-2 bg-orange-50 rounded-lg text-orange-600">
              <TrendingUp className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-neutral-900">Most Read Articles</h3>
          </div>
          <div className="space-y-4">
            {topArticles.length > 0 ? (
              topArticles.map((article, idx) => (
                <div key={article.id} className="flex items-start gap-4 p-3 hover:bg-neutral-50 rounded-xl transition-colors border border-transparent hover:border-neutral-100">
                   <span className={`flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold ${
                    idx === 0 ? 'bg-yellow-100 text-yellow-700' :
                    idx === 1 ? 'bg-gray-100 text-gray-700' :
                    idx === 2 ? 'bg-orange-100 text-orange-700' : 'bg-neutral-100 text-neutral-500'
                  }`}>
                    {idx + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-semibold text-neutral-900 truncate" title={article.title}>
                      {article.title}
                    </h4>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs px-2 py-0.5 bg-blue-50 text-blue-600 rounded-md font-medium">
                        {article.category}
                      </span>
                      <span className="text-xs text-neutral-400">•</span>
                      <span className="text-xs text-neutral-500">
                        {new Date(article.publishedAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-neutral-900">{article.views?.toLocaleString()}</p>
                    <p className="text-xs text-neutral-500">Views</p>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-10 text-neutral-400">
                <TrendingUp className="w-12 h-12 mx-auto mb-3 opacity-20" />
                <p>No article views in this period.</p>
              </div>
            )}
          </div>
        </div>

        {/* Most Shared */}
        <div className="bg-white p-6 rounded-2xl border border-neutral-100 shadow-sm">
          <div className="flex items-center gap-2 mb-6">
             <div className="p-2 bg-purple-50 rounded-lg text-purple-600">
              <Share2 className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-neutral-900">Social Shares</h3>
          </div>
          <div className="space-y-4">
             {Object.entries(mostShared).map(([platform, count], idx) => (
              <div key={platform} className="flex items-center justify-between p-4 bg-neutral-50 rounded-2xl">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white shadow-sm ${
                    platform === 'FACEBOOK' ? 'bg-[#1877F2]' :
                    platform === 'TWITTER' ? 'bg-[#1DA1F2]' :
                    platform === 'LINKEDIN' ? 'bg-[#0A66C2]' :
                    platform === 'TELEGRAM' ? 'bg-[#0088cc]' : 'bg-gray-500'
                  }`}>
                    {platform.charAt(0)}
                  </div>
                  <div>
                    <p className="font-semibold text-neutral-900 capitalize text-sm">{platform.toLowerCase()}</p>
                    <p className="text-xs text-neutral-500">Platform</p>
                  </div>
                </div>
                <div className="text-right">
                   <p className="text-xl font-bold text-neutral-900">{count}</p>
                   <p className="text-xs text-neutral-500">Shares</p>
                </div>
              </div>
            ))}
             {Object.keys(mostShared).length === 0 && (
              <div className="text-center py-10 text-neutral-400">
                <Share2 className="w-12 h-12 mx-auto mb-3 opacity-20" />
                <p>No share data collected yet.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContentPerformanceSection;
