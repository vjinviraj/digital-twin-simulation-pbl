import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Area,
  AreaChart
} from 'recharts';
import dataSimulator from '../../services/dataSimulator';

const DataCharts = ({ dataHistory }) => {
  // Get thresholds from data simulator
  const thresholds = dataSimulator.getThresholds ? dataSimulator.getThresholds() : {
    temperature: { min: 50, max: 85, critical_min: 40, critical_max: 90 },
    vibration: { min: 0.5, max: 3.0, critical_min: 0.1, critical_max: 4.0 },
    current: { min: 3.0, max: 6.0, critical_min: 2.0, critical_max: 7.0 },
    rpm: { min: 1400, max: 1500, critical_min: 1200, critical_max: 1600 },
    efficiency: { min: 90, max: 97, critical_min: 85, critical_max: 99 }
  };

  // Format data for Recharts
  const chartData = dataHistory.map(point => ({
    timestamp: new Date(point.timestamp).toLocaleTimeString(),
    time: new Date(point.timestamp),
    temperature: point.temperature,
    vibration: point.vibration,
    current: point.current,
    rpm: point.rpm,
    efficiency: point.efficiency,
    hasFault: point.fault ? true : false
  }));

  // Custom tooltip formatter
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-gray-800 p-3 border border-gray-600 shadow-xl rounded-lg">
          <p className="text-white font-semibold">{label}</p>
          {payload.map((entry, index) => (
            <p key={index} style={{ color: entry.color }} className="text-gray-300">
              {entry.name}: <span className="font-semibold text-white">{entry.value} {getUnit(entry.dataKey)}</span>
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  const getUnit = (dataKey) => {
    const units = {
      temperature: '°C',
      vibration: 'mm/s',
      current: 'A',
      rpm: 'RPM',
      efficiency: '%'
    };
    return units[dataKey] || '';
  };

  // Chart configurations with updated domains and thresholds
  const chartConfigs = [
    {
      key: 'temperature',
      title: 'Temperature',
      dataKey: 'temperature',
      color: '#ef4444',
      stroke: '#ef4444',
      fill: 'url(#colorTemperature)',
      domain: [30, 100],
      unit: '°C',
      minThreshold: thresholds.temperature.min,
      maxThreshold: thresholds.temperature.max,
      criticalMin: thresholds.temperature.critical_min,
      criticalMax: thresholds.temperature.critical_max
    },
    {
      key: 'vibration',
      title: 'Vibration',
      dataKey: 'vibration',
      color: '#8b5cf6',
      stroke: '#8b5cf6',
      fill: 'url(#colorVibration)',
      domain: [0, 5],
      unit: 'mm/s',
      minThreshold: thresholds.vibration.min,
      maxThreshold: thresholds.vibration.max,
      criticalMin: thresholds.vibration.critical_min,
      criticalMax: thresholds.vibration.critical_max
    },
    {
      key: 'current',
      title: 'Current',
      dataKey: 'current',
      color: '#06b6d4',
      stroke: '#06b6d4',
      fill: 'url(#colorCurrent)',
      domain: [1, 9],
      unit: 'A',
      minThreshold: thresholds.current.min,
      maxThreshold: thresholds.current.max,
      criticalMin: thresholds.current.critical_min,
      criticalMax: thresholds.current.critical_max
    },
    {
      key: 'rpm',
      title: 'RPM',
      dataKey: 'rpm',
      color: '#10b981',
      stroke: '#10b981',
      fill: 'url(#colorRpm)',
      domain: [1100, 1700],
      unit: 'RPM',
      minThreshold: thresholds.rpm.min,
      maxThreshold: thresholds.rpm.max,
      criticalMin: thresholds.rpm.critical_min,
      criticalMax: thresholds.rpm.critical_max
    },
    {
      key: 'efficiency',
      title: 'Efficiency',
      dataKey: 'efficiency',
      color: '#f59e0b',
      stroke: '#f59e0b',
      fill: 'url(#colorEfficiency)',
      domain: [80, 100],
      unit: '%',
      fullWidth: true,
      minThreshold: thresholds.efficiency.min,
      maxThreshold: thresholds.efficiency.max,
      criticalMin: thresholds.efficiency.critical_min,
      criticalMax: thresholds.efficiency.critical_max
    }
  ];

  // Render threshold lines for a chart
  const renderThresholdLines = (config) => {
    return (
      <>
        {/* Minimum Safe Threshold Line */}
        <Line
          type="monotone"
          dataKey={() => config.minThreshold}
          stroke="#f59e0b"
          strokeDasharray="3 3"
          strokeWidth={1}
          dot={false}
          name={`Min Safe (${config.minThreshold}${config.unit})`}
        />
        {/* Maximum Safe Threshold Line */}
        <Line
          type="monotone"
          dataKey={() => config.maxThreshold}
          stroke="#f59e0b"
          strokeDasharray="3 3"
          strokeWidth={1}
          dot={false}
          name={`Max Safe (${config.maxThreshold}${config.unit})`}
        />
        {/* Critical Minimum Threshold Line */}
        <Line
          type="monotone"
          dataKey={() => config.criticalMin}
          stroke="#ef4444"
          strokeDasharray="5 5"
          strokeWidth={1.5}
          dot={false}
          name={`Critical Min (${config.criticalMin}${config.unit})`}
        />
        {/* Critical Maximum Threshold Line */}
        <Line
          type="monotone"
          dataKey={() => config.criticalMax}
          stroke="#ef4444"
          strokeDasharray="5 5"
          strokeWidth={1.5}
          dot={false}
          name={`Critical Max (${config.criticalMax}${config.unit})`}
        />
      </>
    );
  };

  // Render a single chart
  const renderChart = (config) => (
    <div key={config.key} className={config.fullWidth ? 'lg:col-span-2' : ''}>
      <div className="space-y-2">
        <h3 className="text-lg font-semibold text-white">{config.title}</h3>
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
              <defs>
                <linearGradient id={`color${config.title}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={config.color} stopOpacity={0.4}/>
                  <stop offset="95%" stopColor={config.color} stopOpacity={0.1}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis 
                dataKey="timestamp" 
                tick={{ fontSize: 12, fill: '#9CA3AF' }}
                tickFormatter={(value) => value.split(':').slice(0, 2).join(':')}
                stroke="#4B5563"
              />
              <YAxis 
                domain={config.domain}
                tick={{ fontSize: 12, fill: '#9CA3AF' }}
                width={40}
                stroke="#4B5563"
              />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone"
                dataKey={config.dataKey}
                stroke={config.stroke}
                fillOpacity={1}
                fill={`url(#color${config.title})`}
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4, stroke: config.stroke, strokeWidth: 2 }}
                name={`${config.title} (${config.unit})`}
              />
              {/* Threshold Lines */}
              {renderThresholdLines(config)}
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div className="flex justify-between text-sm text-gray-400">
          <span>Safe: {getSafeRange(config.dataKey)}</span>
          <span>Critical: {getCriticalRange(config.dataKey)}</span>
        </div>
        <div className="text-xs text-gray-500 flex justify-between">
          <span>Min: {getMinThreshold(config.dataKey)}</span>
          <span>Max: {getMaxThreshold(config.dataKey)}</span>
        </div>
      </div>
    </div>
  );

  const getSafeRange = (dataKey) => {
    const ranges = {
      temperature: `${thresholds.temperature.min}-${thresholds.temperature.max}°C`,
      vibration: `${thresholds.vibration.min}-${thresholds.vibration.max} mm/s`,
      current: `${thresholds.current.min}-${thresholds.current.max} A`,
      rpm: `${thresholds.rpm.min}-${thresholds.rpm.max} RPM`,
      efficiency: `${thresholds.efficiency.min}-${thresholds.efficiency.max}%`
    };
    return ranges[dataKey];
  };

  const getCriticalRange = (dataKey) => {
    const ranges = {
      temperature: `<${thresholds.temperature.critical_min}°C or >${thresholds.temperature.critical_max}°C`,
      vibration: `<${thresholds.vibration.critical_min} mm/s or >${thresholds.vibration.critical_max} mm/s`,
      current: `<${thresholds.current.critical_min}A or >${thresholds.current.critical_max}A`,
      rpm: `<${thresholds.rpm.critical_min} RPM or >${thresholds.rpm.critical_max} RPM`,
      efficiency: `<${thresholds.efficiency.critical_min}%`
    };
    return ranges[dataKey];
  };

  const getMinThreshold = (dataKey) => {
    const mins = {
      temperature: `${thresholds.temperature.min}°C`,
      vibration: `${thresholds.vibration.min} mm/s`,
      current: `${thresholds.current.min}A`,
      rpm: `${thresholds.rpm.min} RPM`,
      efficiency: `${thresholds.efficiency.min}%`
    };
    return mins[dataKey];
  };

  const getMaxThreshold = (dataKey) => {
    const maxs = {
      temperature: `${thresholds.temperature.max}°C`,
      vibration: `${thresholds.vibration.max} mm/s`,
      current: `${thresholds.current.max}A`,
      rpm: `${thresholds.rpm.max} RPM`,
      efficiency: `${thresholds.efficiency.max}%`
    };
    return maxs[dataKey];
  };

  return (
    <div className="bg-gray-900 rounded-lg shadow-xl p-6 border border-gray-700">
      <h2 className="text-2xl font-semibold text-white mb-6">
        Real-time Monitoring
      </h2>
      
      {/* Threshold Legend */}
      <div className="mb-4 p-3 bg-gray-800 rounded-lg border border-gray-600">
        <h3 className="font-semibold text-white mb-2">Threshold Legend</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
          <div className="flex items-center space-x-1">
            <div className="w-3 h-0.5 bg-[#f59e0b]"></div>
            <span className="text-gray-300">Safe Range</span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-3 h-0.5 bg-[#ef4444] border-dashed border"></div>
            <span className="text-gray-300">Critical Limit</span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-3 h-1 bg-[#ef4444] rounded-sm"></div>
            <span className="text-gray-300">Actual Value</span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-3 h-1 bg-[#374151]"></div>
            <span className="text-gray-300">Grid Lines</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {chartConfigs.map(renderChart)}
      </div>

      {/* Data Summary */}
      {dataHistory.length > 0 && (
        <div className="mt-6 p-4 bg-gray-800 rounded-lg border border-gray-600">
          <h3 className="font-semibold text-white mb-2">Data Summary</h3>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-sm">
            <div>
              <span className="text-gray-400">Data Points: </span>
              <span className="font-semibold text-white">{dataHistory.length}</span>
            </div>
            <div>
              <span className="text-gray-400">Duration: </span>
              <span className="font-semibold text-white">
                {Math.round((new Date() - new Date(dataHistory[0]?.timestamp)) / 1000)}s
              </span>
            </div>
            <div>
              <span className="text-gray-400">Update Rate: </span>
              <span className="font-semibold text-white">1s</span>
            </div>
            <div>
              <span className="text-gray-400">Faults Detected: </span>
              <span className="font-semibold text-white">
                {dataHistory.filter(point => point.fault).length}
              </span>
            </div>
            <div>
              <span className="text-gray-400">Avg Efficiency: </span>
              <span className="font-semibold text-white">
                {(dataHistory.reduce((sum, point) => sum + point.efficiency, 0) / dataHistory.length).toFixed(1)}%
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DataCharts;