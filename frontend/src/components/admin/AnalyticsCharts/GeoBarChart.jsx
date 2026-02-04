import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

/**
 * GeoBarChart - Horizontal bar chart showing geographic distribution
 */
const GeoBarChart = ({ data }) => {
  // Transform object data to array format for recharts
  const chartData = data ? Object.entries(data)
    .map(([name, value]) => ({ name, value: Number(value) || 0 }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 5) : [];

  const total = chartData.reduce((sum, item) => sum + item.value, 0);

  // Color gradient from dark to light blue
  const COLORS = ['#1e40af', '#2563eb', '#3b82f6', '#60a5fa', '#93c5fd'];

  if (!chartData.length || total === 0) {
    return (
      <div className="h-48 flex items-center justify-center text-neutral-400">
        No geographic data available
      </div>
    );
  }

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const item = payload[0].payload;
      const percentage = ((item.value / total) * 100).toFixed(1);
      return (
        <div className="bg-white p-3 rounded-lg shadow-lg border border-neutral-200">
          <p className="font-medium text-neutral-900">{item.name}</p>
          <p className="text-sm text-neutral-600">{item.value.toLocaleString()} visits ({percentage}%)</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-3">
      {chartData.map((item, index) => {
        const percentage = total > 0 ? ((item.value / total) * 100).toFixed(0) : 0;
        return (
          <div key={item.name}>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-neutral-700">{item.name}</span>
              <span className="font-medium text-neutral-900">{percentage}%</span>
            </div>
            <div className="w-full bg-neutral-100 rounded-full h-2.5">
              <div 
                className="h-2.5 rounded-full transition-all duration-500"
                style={{ 
                  width: `${percentage}%`,
                  backgroundColor: COLORS[index % COLORS.length]
                }}
              ></div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default GeoBarChart;
