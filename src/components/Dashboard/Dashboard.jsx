import React, { useState, useEffect } from 'react';
import DigitalTwin from '../DigitalTwin/DigitalTwin';
import DataCharts from '../Charts/DataCharts';
import AlertsPanel from '../Alerts/AlertsPanel';
import RootCauseAnalysis from '../Analysis/RootCauseAnalysis';
import ControlPanel from '../Controls/ControlPanel';
import dataSimulator from '../../services/dataSimulator';

const Dashboard = () => {
  const [machineData, setMachineData] = useState(null);
  const [dataHistory, setDataHistory] = useState([]);
  const [isRunning, setIsRunning] = useState(false);
  const [intervalId, setIntervalId] = useState(null);

  // Start the simulation
  const startSimulation = () => {
    if (!isRunning) {
      setIsRunning(true);
      
      // Generate initial data
      const initialData = dataSimulator.generateData();
      setMachineData(initialData);
      setDataHistory(dataSimulator.getDataHistory());

      // Set up real-time data updates
      const id = setInterval(() => {
        const newData = dataSimulator.generateData();
        setMachineData(newData);
        setDataHistory(dataSimulator.getDataHistory());
      }, 1000); // Update every second

      setIntervalId(id);
    }
  };

  // Stop the simulation
  const stopSimulation = () => {
    if (isRunning && intervalId) {
      clearInterval(intervalId);
      setIntervalId(null);
      setIsRunning(false);
    }
  };

  // Reset the entire system
  const resetSystem = () => {
    // Stop if running
    if (intervalId) {
      clearInterval(intervalId);
      setIntervalId(null);
    }
    
    setIsRunning(false);
    setMachineData(null);
    setDataHistory([]);
    
    // Reset the data simulator
    dataSimulator.reset();
  };

  // Initialize with stopped state
  useEffect(() => {
    // Generate one initial data point for display
    const initialData = dataSimulator.generateData();
    setMachineData(initialData);
    setDataHistory(dataSimulator.getDataHistory());
    
    return () => {
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, []);

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 p-6">
      {/* Header */}
      <header className="mb-8">
        <h1 className="text-4xl font-bold text-white text-center">
          Digital Twin Monitoring System
        </h1>
        <p className="text-gray-400 text-center mt-2">
          Real-time fault detection and root cause analysis
        </p>
      </header>

      {/* Main Dashboard Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 max-w-7xl mx-auto">
        
        {/* Left Column - Controls and Digital Twin */}
        <div className="lg:col-span-1 space-y-6">
          {/* Control Panel */}
          <ControlPanel 
            isRunning={isRunning}
            onStart={startSimulation}
            onStop={stopSimulation}
            onReset={resetSystem}
            machineData={machineData}
          />
          
          {/* Digital Twin Visualization */}
          <DigitalTwin machineData={machineData} />
        </div>

        {/* Right Column - Charts */}
        <div className="lg:col-span-3">
          <DataCharts dataHistory={dataHistory} />
        </div>

        {/* Bottom Row - Alerts & Analysis */}
        <div className="lg:col-span-4 grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* Alerts Panel */}
          <AlertsPanel machineData={machineData} />

          {/* Analysis Panel */}
          <RootCauseAnalysis machineData={machineData} />
        </div>
      </div>

      {/* Status Bar */}
      <footer className="mt-8 text-center text-gray-400">
        <p>
          System Status: 
          <span className={`font-semibold ml-2 ${
            isRunning ? 'text-green-400' : 'text-red-400'
          }`}>
            {isRunning ? 'LIVE MONITORING' : 'SIMULATION STOPPED'}
          </span> 
          | Data Points: <span className="font-semibold text-white">{dataHistory.length}</span>
          {!isRunning && (
            <span className="ml-4 text-yellow-400 font-semibold">
              ⚠️ Simulation Paused - Click Start to resume
            </span>
          )}
        </p>
      </footer>
    </div>
  );
};

export default Dashboard;