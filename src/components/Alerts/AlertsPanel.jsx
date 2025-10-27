import React from 'react';
import dataSimulator from '../../services/dataSimulator';

const AlertsPanel = ({ machineData }) => {
  const faultLog = dataSimulator.getFaultLog();

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'critical':
        return 'bg-gray-800 border-red-500/30 text-red-400';
      case 'warning':
        return 'bg-gray-800 border-yellow-500/30 text-yellow-400';
      default:
        return 'bg-gray-800 border-gray-600 text-gray-300';
    }
  };

  const getSeverityIcon = (severity) => {
    switch (severity) {
      case 'critical':
        return '🔴';
      case 'warning':
        return '🟡';
      default:
        return '🔵';
    }
  };

  const getFaultTypeColor = (type) => {
    const colors = {
      overheating: 'bg-gray-800 border-red-500/20',
      high_vibration: 'bg-gray-800 border-yellow-500/20',
      current_surge: 'bg-gray-800 border-yellow-500/20',
      rpm_fluctuation: 'bg-gray-800 border-blue-500/20',
      bearing_wear: 'bg-gray-800 border-purple-500/20',
      critical_temperature: 'bg-gray-800 border-red-500/20',
      high_temperature: 'bg-gray-800 border-yellow-500/20',
      critical_vibration: 'bg-gray-800 border-red-500/20',
      high_vibration: 'bg-gray-800 border-yellow-500/20',
      critical_current: 'bg-gray-800 border-red-500/20',
      high_current: 'bg-gray-800 border-yellow-500/20',
      low_rpm: 'bg-gray-800 border-blue-500/20'
    };
    return colors[type] || 'bg-gray-800 border-gray-600';
  };

  const getFaultSuggestions = (faultType) => {
    const suggestions = {
      overheating: 'Check cooling system, clean air filters, verify fan operation',
      high_vibration: 'Inspect bearings, check alignment, verify foundation bolts',
      current_surge: 'Check for mechanical binding, verify voltage supply, inspect motor load',
      rpm_fluctuation: 'Check drive system, inspect encoder, verify control signals',
      bearing_wear: 'Schedule bearing replacement, check lubrication, monitor vibration levels',
      critical_temperature: 'IMMEDIATE SHUTDOWN REQUIRED - Check cooling system immediately',
      high_temperature: 'Reduce load, improve ventilation, monitor closely',
      critical_vibration: 'IMMEDIATE SHUTDOWN - Risk of mechanical failure',
      critical_current: 'IMMEDIATE SHUTDOWN - Electrical overload detected'
    };
    return suggestions[faultType] || 'Investigate abnormal parameter readings';
  };

  return (
    <div className="bg-gray-900 rounded-lg shadow-xl p-6 border border-gray-700 h-full">
      <h2 className="text-2xl font-semibold text-white mb-4">
        System Alerts & Fault Log
      </h2>

      {/* Current Active Alerts */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-200 mb-3 flex items-center">
          <span className="w-3 h-3 bg-red-500 rounded-full mr-2 animate-pulse"></span>
          Active Alerts
          {machineData?.fault && machineData.fault.length > 0 && (
            <span className="ml-2 bg-red-500 text-white text-sm px-2 py-1 rounded-full">
              {machineData.fault.length}
            </span>
          )}
        </h3>

        {machineData?.fault && machineData.fault.length > 0 ? (
          <div className="space-y-3 max-h-48 overflow-y-auto">
            {machineData.fault.map((fault, index) => (
              <div
                key={index}
                className={`p-3 rounded-lg border ${getSeverityColor(fault.severity)}`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-2">
                    <span className="text-lg">{getSeverityIcon(fault.severity)}</span>
                    <div>
                      <p className="font-semibold">{fault.message}</p>
                      <p className="text-sm text-gray-400 mt-1">
                        {getFaultSuggestions(fault.type)}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs text-gray-500 whitespace-nowrap">
                    {new Date().toLocaleTimeString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-4 bg-gray-800 border border-green-500/30 rounded-lg text-green-400 text-center">
            <span className="text-lg mr-2">✅</span>
            No active alerts - All systems normal
          </div>
        )}
      </div>

      {/* Fault History */}
      <div>
        <h3 className="text-lg font-semibold text-gray-200 mb-3">
          Fault History
        </h3>
        
        {faultLog.length > 0 ? (
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {faultLog.map((fault, index) => (
              <div
                key={index}
                className={`p-3 rounded-lg border ${getFaultTypeColor(fault.type)} ${
                  fault.resolved ? 'opacity-60' : ''
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-1">
                      <span className={`inline-block w-2 h-2 rounded-full ${
                        fault.resolved ? 'bg-green-500' : 'bg-red-500'
                      }`}></span>
                      <span className="font-medium text-gray-200 capitalize">
                        {fault.type.replace(/_/g, ' ')}
                      </span>
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        fault.severity === 'critical' 
                          ? 'bg-red-500/20 text-red-400' 
                          : 'bg-yellow-500/20 text-yellow-400'
                      }`}>
                        {fault.severity}
                      </span>
                    </div>
                    <p className="text-sm text-gray-400 mb-1">{fault.message}</p>
                    <div className="flex justify-between text-xs text-gray-500">
                      <span>
                        {new Date(fault.timestamp).toLocaleString()}
                      </span>
                      {fault.resolved && (
                        <span className="text-green-400">
                          Resolved: {new Date(fault.resolvedAt).toLocaleTimeString()}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-4 bg-gray-800 border border-gray-600 rounded-lg text-gray-400 text-center">
            No fault history recorded
          </div>
        )}
      </div>

      {/* Statistics */}
      <div className="mt-4 pt-4 border-t border-gray-700">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="text-center p-2 bg-gray-800 rounded-lg border border-gray-600">
            <div className="font-semibold text-white">
              {faultLog.filter(f => !f.resolved).length}
            </div>
            <div className="text-gray-400">Active</div>
          </div>
          <div className="text-center p-2 bg-gray-800 rounded-lg border border-gray-600">
            <div className="font-semibold text-white">
              {faultLog.filter(f => f.resolved).length}
            </div>
            <div className="text-gray-400">Resolved</div>
          </div>
          <div className="text-center p-2 bg-gray-800 rounded-lg border border-gray-600">
            <div className="font-semibold text-white">
              {faultLog.filter(f => f.severity === 'critical').length}
            </div>
            <div className="text-gray-400">Critical</div>
          </div>
          <div className="text-center p-2 bg-gray-800 rounded-lg border border-gray-600">
            <div className="font-semibold text-white">
              {faultLog.length}
            </div>
            <div className="text-gray-400">Total</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AlertsPanel;