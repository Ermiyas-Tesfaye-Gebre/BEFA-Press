import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';

/**
 * DeviceDonut - Donut chart showing device breakdown (Mobile/Desktop/Tablet)
 */
const DeviceDonut = ({ data }) => {
  // Transform object data to array format for recharts
  const chartData = data ? Object.entries(data).map(([name, value]) => ({
    name: name === 'MOBILE' ? 'Mobile' : name === 'DESKTOP' ? 'Desktop' : name === 'TABLET' ? 'Tablet' : name,
    value: Number(value) || 0
  })) : [];

  const COLORS = ['#8b5cf6', '#c4b5fd', '#ddd6fe'];

  const total = chartData.reduce((sum, item) => sum + item.value, 0);

  if (!chartData.length || total === 0) {
    return (
      <div className="h-48 flex items-center justify-center text-neutral-400">
        No device data available
      </div>
    );
  }

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const item = payload[0];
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

  const renderCustomizedLabel = ({ cx, cy }) => {
    const mainDevice = chartData.reduce((a, b) => a.value > b.value ? a : b);
    const percentage = ((mainDevice.value / total) * 100).toFixed(0);
    return (
      <text x={cx} y={cy} textAnchor="middle" dominantBaseline="middle">
        <tspan x={cx} dy="-0.5em" className="text-2xl font-bold fill-neutral-900">{percentage}%</tspan>
        <tspan x={cx} dy="1.5em" className="text-xs fill-neutral-500">{mainDevice.name}</tspan>
      </text>
    );
  };

  return (
    <div className="flex items-center gap-4">
      <div className="w-32 h-32">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              innerRadius={35}
              outerRadius={55}
              paddingAngle={2}
              dataKey="value"
              labelLine={false}
              label={renderCustomizedLabel}
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="text-xs space-y-2">
        {chartData.map((item, index) => {
          const percentage = ((item.value / total) * 100).toFixed(0);
          return (
            <div key={item.name} className="flex items-center">
              <div 
                className="w-3 h-3 rounded-full mr-2" 
                style={{ backgroundColor: COLORS[index % COLORS.length] }}
              ></div>
              <span className="text-neutral-600">{item.name} ({percentage}%)</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default DeviceDonut;
