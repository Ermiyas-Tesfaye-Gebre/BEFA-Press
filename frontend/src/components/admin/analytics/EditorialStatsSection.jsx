import { useState, useEffect } from 'react';
import { 
  FileCheck, FileClock, FileX, FileQuestion, RefreshCw, PieChart as PieIcon, Award
} from 'lucide-react';
import { 
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { analyticsApi } from '../../../api/analyticsApi';

const COLORS = {
  PUBLISHED: '#10B981', // Green
  PENDING: '#F59E0B',   // Yellow
  DRAFT: '#9CA3AF',     // Gray
  ARCHIVED: '#EF4444',  // Red
  REJECTED: '#EF4444'   // Red
};

const EditorialStatsSection = () => {
  const [loading, setLoading] = useState(true);
  const [editorialStats, setEditorialStats] = useState(null);
  const [intellectuals, setIntellectuals] = useState([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [editorialRes, intellectualsRes] = await Promise.all([
        analyticsApi.getEditorialStats(),
        analyticsApi.getIntellectualStats(10)
      ]);
      setEditorialStats(editorialRes.data);
      setIntellectuals(intellectualsRes.data || []);
    } catch (err) {
      console.error('Editorial stats error:', err);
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

  const stats = editorialStats || {
    newsDraft: 0, newsPublished: 0, newsPending: 0, newsArchived: 0,
    opinionsDraft: 0, opinionsPublished: 0, opinionsPending: 0, opinionsRejected: 0,
    totalNews: 0, totalOpinions: 0, totalContent: 0
  };

  const newsData = [
    { name: 'Published', value: stats.newsPublished, color: COLORS.PUBLISHED },
    { name: 'Pending', value: stats.newsPending, color: COLORS.PENDING },
    { name: 'Draft', value: stats.newsDraft, color: COLORS.DRAFT },
    { name: 'Archived', value: stats.newsArchived, color: COLORS.ARCHIVED }
  ].filter(item => item.value > 0);

  const opinionData = [
    { name: 'Published', value: stats.opinionsPublished, color: COLORS.PUBLISHED },
    { name: 'Pending', value: stats.opinionsPending, color: COLORS.PENDING },
    { name: 'Draft', value: stats.opinionsDraft, color: COLORS.DRAFT },
    { name: 'Rejected', value: stats.opinionsRejected, color: COLORS.REJECTED }
  ].filter(item => item.value > 0);


  return (
    <div className="space-y-8">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-6 rounded-2xl text-white shadow-lg relative overflow-hidden">
          <div className="relative z-10">
             <p className="text-blue-100 text-sm font-medium">Total News</p>
             <p className="text-4xl font-black mt-2 tracking-tight">{stats.totalNews}</p>
          </div>
          <FileCheck className="absolute right-4 bottom-4 w-16 h-16 text-white/10" />
        </div>
        <div className="bg-gradient-to-br from-indigo-500 to-indigo-600 p-6 rounded-2xl text-white shadow-lg relative overflow-hidden">
          <div className="relative z-10">
             <p className="text-indigo-100 text-sm font-medium">Total Opinions</p>
             <p className="text-4xl font-black mt-2 tracking-tight">{stats.totalOpinions}</p>
          </div>
          <Award className="absolute right-4 bottom-4 w-16 h-16 text-white/10" />
        </div>
        <div className="bg-gradient-to-br from-purple-500 to-purple-600 p-6 rounded-2xl text-white shadow-lg relative overflow-hidden">
          <div className="relative z-10">
            <p className="text-purple-100 text-sm font-medium">Total Content</p>
            <p className="text-4xl font-black mt-2 tracking-tight">{stats.totalContent}</p>
          </div>
          <PieIcon className="absolute right-4 bottom-4 w-16 h-16 text-white/10" />
        </div>
      </div>

      {/* Status Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* News Status */}
        <div className="bg-white p-6 rounded-2xl border border-neutral-100 shadow-sm">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-blue-50 rounded-lg text-blue-600">
              <PieIcon className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-neutral-900">News Status</h3>
          </div>
          <div className="flex flex-col sm:flex-row items-center gap-8">
             <div className="h-[200px] w-[200px] flex-shrink-0">
               <ResponsiveContainer width="100%" height="100%">
                 <PieChart>
                    <Pie
                      data={newsData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {newsData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                 </PieChart>
               </ResponsiveContainer>
             </div>
             <div className="flex-1 w-full grid grid-cols-2 gap-4">
                {newsData.map((item) => (
                  <div key={item.name} className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                    <div>
                      <p className="text-lg font-bold text-neutral-900">{item.value}</p>
                      <p className="text-xs text-neutral-500">{item.name}</p>
                    </div>
                  </div>
                ))}
                {newsData.length === 0 && <p className="text-sm text-neutral-400">No data available</p>}
             </div>
          </div>
        </div>

        {/* Opinion Status */}
        <div className="bg-white p-6 rounded-2xl border border-neutral-100 shadow-sm">
          <div className="flex items-center gap-3 mb-6">
             <div className="p-2 bg-indigo-50 rounded-lg text-indigo-600">
               <Award className="w-5 h-5" />
             </div>
            <h3 className="font-bold text-neutral-900">Opinion Status</h3>
          </div>
          <div className="flex flex-col sm:flex-row items-center gap-8">
             <div className="h-[200px] w-[200px] flex-shrink-0">
               <ResponsiveContainer width="100%" height="100%">
                 <PieChart>
                    <Pie
                      data={opinionData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {opinionData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                 </PieChart>
               </ResponsiveContainer>
             </div>
             <div className="flex-1 w-full grid grid-cols-2 gap-4">
                {opinionData.map((item) => (
                  <div key={item.name} className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                    <div>
                      <p className="text-lg font-bold text-neutral-900">{item.value}</p>
                      <p className="text-xs text-neutral-500">{item.name}</p>
                    </div>
                  </div>
                ))}
                 {opinionData.length === 0 && <p className="text-sm text-neutral-400">No data available</p>}
             </div>
          </div>
        </div>
      </div>

      {/* Top Intellectuals */}
      <div className="bg-white p-6 rounded-2xl border border-neutral-100 shadow-sm">
        <h3 className="font-bold text-neutral-900 mb-6">Top Intellectual Authors</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-neutral-100">
                <th className="text-left py-3 px-4 text-xs font-bold text-neutral-500 uppercase tracking-wider">Rank</th>
                <th className="text-left py-3 px-4 text-xs font-bold text-neutral-500 uppercase tracking-wider">Author</th>
                <th className="text-right py-3 px-4 text-xs font-bold text-neutral-500 uppercase tracking-wider">Opinions</th>
                <th className="text-right py-3 px-4 text-xs font-bold text-neutral-500 uppercase tracking-wider">Views</th>
                <th className="text-right py-3 px-4 text-xs font-bold text-neutral-500 uppercase tracking-wider">Shares</th>
              </tr>
            </thead>
            <tbody>
              {intellectuals.map((author, idx) => (
                <tr key={author.authorId} className="border-b border-neutral-50 hover:bg-neutral-50 transition-colors">
                  <td className="py-3 px-4">
                    <span className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold ${
                      idx === 0 ? 'bg-yellow-100 text-yellow-700' :
                      idx === 1 ? 'bg-gray-100 text-gray-700' :
                      idx === 2 ? 'bg-orange-100 text-orange-700' : 'bg-neutral-100 text-neutral-500'
                    }`}>{idx + 1}</span>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      {author.profilePic ? (
                        <img src={author.profilePic} alt="" className="w-10 h-10 rounded-full object-cover border-2 border-white shadow-sm" />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center border-2 border-white shadow-sm">
                          <span className="text-indigo-600 font-bold text-sm">
                            {author.authorName?.charAt(0) || '?'}
                          </span>
                        </div>
                      )}
                      <div>
                        <p className="font-semibold text-neutral-900">{author.authorName}</p>
                         <p className="text-xs text-neutral-500">Intellectual</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-right font-bold text-neutral-900">{author.totalOpinions}</td>
                  <td className="py-3 px-4 text-right text-neutral-600 font-medium">{author.totalViews?.toLocaleString() || 0}</td>
                  <td className="py-3 px-4 text-right text-neutral-600 font-medium">{author.totalShares || 0}</td>
                </tr>
              ))}
              {intellectuals.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-neutral-400">No intellectual authors found</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default EditorialStatsSection;
