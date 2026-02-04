import { ComposableMap, Geographies, Geography, ZoomableGroup } from 'react-simple-maps';

const geoUrl = 'https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json';

// Country color scale based on visitor percentage
const getCountryColor = (countryName, data) => {
  if (!data || !countryName) return '#f3f4f6';
  
  // Normalize country names for matching
  const normalizedName = countryName.toLowerCase();
  const total = Object.values(data).reduce((sum, val) => sum + Number(val || 0), 0);
  
  for (const [country, value] of Object.entries(data)) {
    if (country.toLowerCase() === normalizedName || 
        normalizedName.includes(country.toLowerCase())) {
      const percentage = total > 0 ? (value / total) * 100 : 0;
      
      // Return color based on percentage
      if (percentage >= 50) return '#1e40af'; // Very high
      if (percentage >= 30) return '#2563eb'; // High
      if (percentage >= 15) return '#3b82f6'; // Medium
      if (percentage >= 5) return '#60a5fa';  // Low
      if (percentage > 0) return '#93c5fd';   // Very low
    }
  }
  
  return '#f3f4f6'; // No data
};

/**
 * GeoHeatmap - World map showing geographic distribution of visitors
 */
const GeoHeatmap = ({ data }) => {
  if (!data || Object.keys(data).length === 0) {
    return (
      <div className="h-48 flex items-center justify-center text-neutral-400">
        No geographic data available
      </div>
    );
  }

  return (
    <div className="relative">
      <ComposableMap
        projection="geoMercator"
        projectionConfig={{
          scale: 100,
          center: [20, 10]
        }}
        style={{ width: '100%', height: '200px' }}
      >
        <ZoomableGroup>
          <Geographies geography={geoUrl}>
            {({ geographies }) =>
              geographies.map((geo) => {
                const countryName = geo.properties.name;
                const fillColor = getCountryColor(countryName, data);
                
                return (
                  <Geography
                    key={geo.rsmKey}
                    geography={geo}
                    fill={fillColor}
                    stroke="#e5e7eb"
                    strokeWidth={0.5}
                    style={{
                      default: { outline: 'none' },
                      hover: { fill: '#1e3a8a', outline: 'none', cursor: 'pointer' },
                      pressed: { outline: 'none' },
                    }}
                  />
                );
              })
            }
          </Geographies>
        </ZoomableGroup>
      </ComposableMap>
      
      {/* Legend */}
      <div className="flex justify-center gap-4 mt-2 text-xs text-neutral-500">
        <span className="flex items-center">
          <div className="w-3 h-3 bg-blue-900 rounded mr-1"></div>High
        </span>
        <span className="flex items-center">
          <div className="w-3 h-3 bg-blue-500 rounded mr-1"></div>Medium
        </span>
        <span className="flex items-center">
          <div className="w-3 h-3 bg-blue-300 rounded mr-1"></div>Low
        </span>
      </div>
    </div>
  );
};

export default GeoHeatmap;
