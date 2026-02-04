import { useState, useEffect } from 'react';
import { 
  DollarSign, Eye, MousePointer, RefreshCw, BarChart3, TrendingUp
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell
} from 'recharts';
import { analyticsApi } from '../../../api/analyticsApi';

const MonetizationSection = () => {
  const [loading, setLoading] = useState(true);
  const [adPerformance, setAdPerformance] = useState([]);
  const [adCTR, setAdCTR] = useState({});

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [perfRes, ctrRes] = await Promise.all([
        analyticsApi.getAdPerformance(),
        analyticsApi.getAdCTR()
      ]);
      // Map backend response: position -> zone for frontend compatibility
      const mappedData = (perfRes.data || []).map(item => ({
        zone: item.position || item.zone,
        impressions: item.impressions || 0,
        clicks: item.clicks || 0,
        ctr: item.ctr || 0
      }));
      setAdPerformance(mappedData);
      setAdCTR(ctrRes.data || {});
    } catch (err) {
      console.error('Monetization stats error:', err);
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

  // Use real data - no more mock data in production
  const zones = adPerformance;

  const totalImpressions = zones.reduce((sum, z) => sum + (z.impressions || 0), 0);
  const totalClicks = zones.reduce((sum, z) => sum + (z.clicks || 0), 0);
  const avgCTR = totalImpressions > 0 ? ((totalClicks / totalImpressions) * 100).toFixed(2) : '0.00';

  // Process data for charts
  const impressionData = zones.map(z => ({
    name: z.zone?.replace(/_/g, ' '),
    impressions: z.impressions,
    clicks: z.clicks
  }));

  const ctrData = zones.map(z => ({
    name: z.zone?.replace(/_/g, ' '),
    ctr: z.impressions > 0 ? ((z.clicks / z.impressions) * 100).toFixed(2) : 0
  }));

  return (
    <div className="space-y-8">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-green-500 to-emerald-600 p-6 rounded-2xl text-white shadow-lg relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <Eye className="w-24 h-24 text-white" />
          </div>
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 bg-white/20 rounded-lg">
                <Eye className="w-6 h-6 text-white" />
              </div>
              <span className="text-green-100 text-sm font-medium">Total Impressions</span>
            </div>
            <p className="text-4xl font-black">{totalImpressions.toLocaleString()}</p>
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-blue-500 to-indigo-600 p-6 rounded-2xl text-white shadow-lg relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <MousePointer className="w-24 h-24 text-white" />
          </div>
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 bg-white/20 rounded-lg">
                <MousePointer className="w-6 h-6 text-white" />
              </div>
              <span className="text-blue-100 text-sm font-medium">Total Clicks</span>
            </div>
            <p className="text-4xl font-black">{totalClicks.toLocaleString()}</p>
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-purple-500 to-violet-600 p-6 rounded-2xl text-white shadow-lg relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <BarChart3 className="w-24 h-24 text-white" />
          </div>
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-3">
               <div className="p-2 bg-white/20 rounded-lg">
                <BarChart3 className="w-6 h-6 text-white" />
              </div>
              <span className="text-purple-100 text-sm font-medium">Avg. CTR</span>
            </div>
            <p className="text-4xl font-black">{avgCTR}%</p>
          </div>
        </div>
      </div>

      {/* Visualizations Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Impressions by Zone Chart */}
        <div className="bg-white p-6 rounded-2xl border border-neutral-100 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-neutral-900 flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-blue-500" />
              Impressions by Zone
            </h3>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={impressionData} layout="vertical" margin={{ left: 40, right: 30 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E5E7EB" />
                <XAxis type="number" hide />
                <YAxis 
                  dataKey="name" 
                  type="category" 
                  width={100} 
                  tick={{ fill: '#6B7280', fontSize: 11, fontWeight: 500 }} 
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip 
                  cursor={{ fill: '#F3F4F6' }}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Bar 
                  dataKey="impressions" 
                  fill="#10B981" 
                  radius={[0, 4, 4, 0]} 
                  barSize={32} 
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* CTR by Zone Chart */}
        <div className="bg-white p-6 rounded-2xl border border-neutral-100 shadow-sm">
          <div className="flex items-center justify-between mb-6">
             <h3 className="font-bold text-neutral-900 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-purple-500" />
              CTR Performance
            </h3>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={ctrData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                 <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                <XAxis 
                  dataKey="name" 
                  tick={{ fill: '#6B7280', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis 
                   tick={{ fill: '#6B7280', fontSize: 11 }}
                   axisLine={false}
                   tickLine={false}
                   unit="%"
                />
                <Tooltip 
                  cursor={{ fill: '#F3F4F6' }}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="ctr" radius={[4, 4, 0, 0]} barSize={48}>
                  {ctrData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.ctr > 2 ? '#10B981' : entry.ctr > 1 ? '#3B82F6' : '#9CA3AF'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Detailed Table */}
      <div className="bg-white p-6 rounded-2xl border border-neutral-100 shadow-sm">
        <h3 className="font-bold text-neutral-900 mb-6">Detailed Performance</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-neutral-100">
                <th className="text-left py-3 px-4 text-xs font-bold text-neutral-500 uppercase tracking-wider">Zone</th>
                <th className="text-right py-3 px-4 text-xs font-bold text-neutral-500 uppercase tracking-wider">Impressions</th>
                <th className="text-right py-3 px-4 text-xs font-bold text-neutral-500 uppercase tracking-wider">Clicks</th>
                <th className="text-right py-3 px-4 text-xs font-bold text-neutral-500 uppercase tracking-wider">CTR</th>
              </tr>
            </thead>
            <tbody>
              {zones.map(zone => {
                const ctr = zone.impressions > 0 ? ((zone.clicks / zone.impressions) * 100).toFixed(2) : '0.00';
                return (
                  <tr key={zone.zone} className="border-b border-neutral-50 hover:bg-neutral-50 transition-colors">
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-neutral-100 rounded-lg">
                           <BarChart3 className="w-4 h-4 text-neutral-500" />
                        </div>
                        <span className="font-medium text-neutral-900">
                          {zone.zone?.replace(/_/g, ' ')}
                        </span>
                      </div>
                    </td>
                    <td className="py-4 px-4 text-right font-bold text-neutral-900">
                      {(zone.impressions || 0).toLocaleString()}
                    </td>
                    <td className="py-4 px-4 text-right text-neutral-600 font-medium">
                      {(zone.clicks || 0).toLocaleString()}
                    </td>
                    <td className="py-4 px-4 text-right">
                      <span className={`px-2 py-1 rounded-md text-xs font-bold ${
                        parseFloat(ctr) > 2 ? 'bg-green-100 text-green-700' : 
                        parseFloat(ctr) > 1 ? 'bg-blue-100 text-blue-700' : 
                        'bg-neutral-100 text-neutral-600'
                      }`}>
                        {ctr}%
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        
        {zones.length === 0 && (
          <div className="mt-8 p-8 text-center bg-neutral-50 rounded-2xl border border-dashed border-neutral-200">
             <BarChart3 className="w-12 h-12 text-neutral-300 mx-auto mb-3" />
            <p className="text-neutral-500 font-medium">No ad performance data available yet.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default MonetizationSection;
