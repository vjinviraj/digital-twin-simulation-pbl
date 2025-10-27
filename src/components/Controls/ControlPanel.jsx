import React from 'react';
import dataSimulator from '../../services/dataSimulator';

const ControlPanel = ({ isRunning, onStart, onStop, onReset, machineData }) => {
  const isAutoStopped = dataSimulator.isSystemAutoStopped();

  const handleRestart = () => {
    dataSimulator.restartSystem();
    onStart(); // Restart the simulation
  };

  return (
    <div className="bg-gray-900 rounded-lg shadow-xl p-6 border border-gray-700">
      <h2 className="text-2xl font-semibold text-white mb-4">
        System Controls
      </h2>

      {/* Emergency Stop Indicator */}
      {isAutoStopped && (
        <div className="mb-4 p-3 bg-red-500/10 border-2 border-red-500/30 rounded-lg">
          <div className="flex items-center space-x-2">
            <span className="text-2xl">🛑</span>
            <div>
              <p className="font-bold text-red-400">EMERGENCY STOP</p>
              <p className="text-sm text-red-300">System halted due to critical fault</p>
            </div>
          </div>
        </div>
      )}

      {/* Control Buttons */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <button
          onClick={isAutoStopped ? handleRestart : onStart}
          disabled={isRunning && !isAutoStopped}
          className={`py-3 px-4 rounded-lg font-semibold transition-all ${
            (isRunning && !isAutoStopped)
              ? 'bg-gray-700 text-gray-500 cursor-not-allowed border border-gray-600'
              : 'bg-green-600 text-white hover:bg-green-700 border border-green-600'
          }`}
        >
          {isAutoStopped ? '🔄 Restart System' : '▶ Start Simulation'}
        </button>
        
        <button
          onClick={onStop}
          disabled={!isRunning}
          className={`py-3 px-4 rounded-lg font-semibold transition-all ${
            !isRunning
              ? 'bg-gray-700 text-gray-500 cursor-not-allowed border border-gray-600'
              : 'bg-red-600 text-white hover:bg-red-700 border border-red-600'
          }`}
        >
          ⏹ Stop Simulation
        </button>
      </div>

      {/* Additional Controls */}
      <div className="grid grid-cols-1 gap-3">
        <button
          onClick={onReset}
          className="py-2 px-4 bg-gray-700 text-white rounded-lg font-semibold hover:bg-gray-600 transition-colors border border-gray-600"
        >
          🔄 Reset System
        </button>
      </div>

      {/* System Status */}
      <div className="mt-6 p-4 bg-gray-800 rounded-lg border border-gray-600">
        <h3 className="font-semibold text-white mb-2">Simulation Status</h3>
        <div className="flex items-center justify-between">
          <span className="text-gray-300">Status:</span>
          <span className={`px-3 py-1 rounded-full font-semibold border ${
            isAutoStopped 
              ? 'bg-red-500/10 text-red-400 border-red-500/30'
              : isRunning 
                ? 'bg-green-500/10 text-green-400 border-green-500/30'
                : 'bg-gray-700 text-gray-400 border-gray-600'
          }`}>
            {isAutoStopped ? 'EMERGENCY STOP' : isRunning ? 'RUNNING' : 'STOPPED'}
          </span>
        </div>
        
        {machineData && (
          <div className="mt-2 text-sm text-gray-400">
            <div className="flex justify-between">
              <span>Last Update:</span>
              <span className="font-semibold text-white">
                {new Date(machineData.timestamp).toLocaleTimeString()}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="mt-4 p-3 bg-gray-800 rounded-lg border border-gray-600">
        <h3 className="font-semibold text-white mb-2">Safety Features</h3>
        <p className="text-sm text-gray-400">
          {isAutoStopped 
            ? 'System automatically stopped due to critical fault. Use Restart after addressing the issue.'
            : 'System will automatically stop if critical faults are detected.'
          }
        </p>
      </div>
    </div>
  );
};

export default ControlPanel;