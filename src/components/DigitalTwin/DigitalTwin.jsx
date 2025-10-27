import React from "react";

const DigitalTwin = ({ machineData }) => {
  const getStatusColor = () => {
    if (!machineData) return "gray-500";

    // Check for critical faults first
    const hasCriticalFault = machineData.fault?.some(
      (f) => f.severity === "critical"
    );
    const hasWarning = machineData.fault?.some((f) => f.severity === "warning");

    if (hasCriticalFault) return "red-500";
    if (hasWarning) return "yellow-500";
    return "green-500";
  };

  const getStatusText = () => {
    if (!machineData) return "Offline";

    const hasCriticalFault = machineData.fault?.some(
      (f) => f.severity === "critical"
    );
    const hasWarning = machineData.fault?.some((f) => f.severity === "warning");

    if (hasCriticalFault) return "Critical Fault";
    if (hasWarning) return "Warning";
    return "Normal";
  };

  const getRotationSpeed = () => {
    if (!machineData) return 0;
    // Convert RPM to animation duration (faster RPM = faster rotation)
    const baseSpeed = 2000; // 2 seconds for 1500 RPM
    return (baseSpeed * 1500) / machineData.rpm;
  };

  return (
    <div className="bg-gray-900 rounded-lg shadow-xl p-6 border border-gray-700">
      <h2 className="text-2xl font-semibold text-white mb-4">
        Motor Digital Twin
      </h2>

      {/* Motor Visualization */}
      <div className="relative h-64 mb-6 bg-gray-800 rounded-lg border-2 border-gray-600 p-4">
        {/* Motor Body */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div
            className={`w-32 h-32 rounded-full border-4 ${
              machineData ? `border-${getStatusColor()}` : 'border-gray-500'
            } bg-gray-700 shadow-lg flex items-center justify-center`}
          >
            <div
              className="w-24 h-24 rounded-full border-2 border-gray-500 bg-gray-600"
              style={{
                animation: machineData
                  ? `spin ${getRotationSpeed()}ms linear infinite`
                  : "none",
              }}
            >
              {/* Motor Shaft */}
              <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-16 h-2 bg-gray-400 rounded-full"></div>
            </div>
          </div>
        </div>

        {/* Temperature Indicator */}
        <div className="absolute top-4 left-4 bg-gray-700 px-2 py-1 rounded border border-gray-600">
          <span className="text-sm text-gray-400">Temp:</span>
          <span
            className={`ml-1 font-semibold ${
              machineData?.temperature > 85
                ? "text-red-400"
                : "text-white"
            }`}
          >
            {machineData?.temperature?.toFixed(1) || "--"}°C
          </span>
        </div>

        {/* Vibration Indicator */}
        <div className="absolute top-4 right-4 bg-gray-700 px-2 py-1 rounded border border-gray-600">
          <span className="text-sm text-gray-400">Vib:</span>
          <span
            className={`ml-1 font-semibold ${
              machineData?.vibration > 3.0
                ? "text-yellow-400"
                : "text-white"
            }`}
          >
            {machineData?.vibration?.toFixed(2) || "--"} mm/s
          </span>
        </div>

        {/* RPM Indicator */}
        <div className="absolute bottom-4 left-4 bg-gray-700 px-2 py-1 rounded border border-gray-600">
          <span className="text-sm text-gray-400">RPM:</span>
          <span
            className={`ml-1 font-semibold ${
              machineData?.rpm < 1400 ? "text-yellow-400" : "text-white"
            }`}
          >
            {machineData?.rpm?.toFixed(0) || "--"}
          </span>
        </div>

        {/* Current Indicator */}
        <div className="absolute bottom-4 right-4 bg-gray-700 px-2 py-1 rounded border border-gray-600">
          <span className="text-sm text-gray-400">Current:</span>
          <span
            className={`ml-1 font-semibold ${
              machineData?.current > 6.0
                ? "text-yellow-400"
                : "text-white"
            }`}
          >
            {machineData?.current?.toFixed(1) || "--"} A
          </span>
        </div>
      </div>

      {/* Status Indicators */}
      <div className="space-y-3">
        <div className="flex justify-between items-center">
          <span className="text-gray-300">Status:</span>
          <span
            className={`px-3 py-1 rounded-full text-white ${
              machineData ? `bg-${getStatusColor()}` : 'bg-gray-500'
            } font-semibold`}
          >
            {getStatusText()}
          </span>
        </div>

        <div className="flex justify-between items-center">
          <span className="text-gray-300">Efficiency:</span>
          <span className="font-semibold text-white">
            {machineData?.efficiency?.toFixed(1) || "--"}%
          </span>
        </div>

        {machineData?.softwareFault && (
          <div className="flex justify-between items-center">
            <span className="text-gray-300">Software:</span>
            <span className="px-3 py-1 rounded-full text-white bg-red-500 font-semibold">
              Fault
            </span>
          </div>
        )}

        <div className="flex justify-between items-center">
          <span className="text-gray-300">Last Update:</span>
          <span className="text-sm text-gray-400">
            {machineData?.timestamp
              ? new Date(machineData.timestamp).toLocaleTimeString()
              : "--"}
          </span>
        </div>
      </div>

      {/* Active Faults */}
      {machineData?.fault && machineData.fault.length > 0 && (
        <div className="mt-4 p-3 bg-red-500/10 border border-red-500/30 rounded-lg">
          <h3 className="font-semibold text-red-400 mb-2">Active Alerts:</h3>
          <ul className="space-y-1">
            {machineData.fault.map((fault, index) => (
              <li key={index} className="text-sm text-red-300">
                • {fault.message}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default DigitalTwin;