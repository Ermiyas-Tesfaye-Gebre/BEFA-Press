import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

/**
 * CategoryPieChart - Pie chart showing category performance
 */
const CategoryPieChart = ({ data }) => {
  // Transform data for recharts
  const chartData = data ? data
    .filter(cat => cat.totalArticles > 0)
    .map(cat => ({
      name: cat.name,
      value: cat.totalViews || cat.totalArticles,
    }))
    .slice(0, 6) : [];

  const COLORS = ['#16a34a', '#eab308', '#ef4444', '#3b82f6', '#8b5cf6', '#ec4899'];

  const total = chartData.reduce((sum, item) => sum + item.value, 0);

  if (!chartData.length || total === 0) {
    return (
      <div className="h-48 flex items-center justify-center text-neutral-400">
        No category data available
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
          <p className="text-sm text-neutral-600">{item.value.toLocaleString()} ({percentage}%)</p>
        </div>
      );
    }
    return null;
  };

  return (
    <ResponsiveContainer width="100%" height={200}>
      <PieChart>
        <Pie
          data={chartData}
          cx="50%"
          cy="50%"
          outerRadius={70}
          dataKey="value"
          label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
          labelLine={{ stroke: '#9ca3af', strokeWidth: 1 }}
        >
          {chartData.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip content={<CustomTooltip />} />
      </PieChart>
    </ResponsiveContainer>
  );
};

export default CategoryPieChart;
