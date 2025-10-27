import React from 'react';
import dataSimulator from '../../services/dataSimulator';

const RootCauseAnalysis = ({ machineData }) => {
  const faultLog = dataSimulator.getFaultLog();
  const dataHistory = dataSimulator.getDataHistory();

  // Diagnostic flow analysis
  const performDiagnosticAnalysis = () => {
    if (!machineData || dataHistory.length < 5) {
      return { 
        diagnosticFlow: [],
        definitiveRootCause: null,
        confidence: 0,
        recommendations: []
      };
    }

    const diagnosticFlow = [];
    const recommendations = [];
    let definitiveRootCause = null;
    let confidence = 0;

    // Step 1: Software/Control System Check
    diagnosticFlow.push({
      step: 1,
      system: 'software',
      check: 'Control System Integrity',
      status: 'checking',
      details: 'Verifying software parameters and control signals'
    });

    const softwareIssues = detectSoftwareIssues();
    if (softwareIssues.length > 0) {
      diagnosticFlow[0].status = 'failed';
      diagnosticFlow[0].details = `Software issues detected: ${softwareIssues.length} problems found`;
      definitiveRootCause = {
        type: 'software',
        category: 'control_system',
        description: 'Software configuration or control system fault',
        issues: softwareIssues,
        confidence: 85
      };
      confidence = 85;
      
      recommendations.push('Review and update control software parameters');
      recommendations.push('Check PLC communication and command sequences');
      recommendations.push('Verify setpoint configurations in control system');
      
      return { diagnosticFlow, definitiveRootCause, confidence, recommendations };
    } else {
      diagnosticFlow[0].status = 'passed';
      diagnosticFlow[0].details = 'Software control system operating normally';
      confidence += 25;
    }

    // Step 2: Sensor Data Validation
    diagnosticFlow.push({
      step: 2,
      system: 'sensors',
      check: 'Sensor Data Integrity',
      status: 'checking',
      details: 'Validating sensor readings and data consistency'
    });

    const sensorIssues = detectSensorIssues();
    if (sensorIssues.length > 0) {
      diagnosticFlow[1].status = 'failed';
      diagnosticFlow[1].details = `Sensor issues detected: ${sensorIssues.length} anomalies`;
      definitiveRootCause = {
        type: 'sensors',
        category: 'data_integrity',
        description: 'Sensor malfunction or data communication issue',
        issues: sensorIssues,
        confidence: 80
      };
      confidence = 80;
      
      recommendations.push('Calibrate and verify sensor accuracy');
      recommendations.push('Check sensor wiring and communication links');
      recommendations.push('Validate data acquisition system');
      
      return { diagnosticFlow, definitiveRootCause, confidence, recommendations };
    } else {
      diagnosticFlow[1].status = 'passed';
      diagnosticFlow[1].details = 'All sensors providing valid data';
      confidence += 25;
    }

    // Step 3: Hardware System Analysis
    diagnosticFlow.push({
      step: 3,
      system: 'hardware',
      check: 'Hardware Component Health',
      status: 'checking',
      details: 'Analyzing mechanical and electrical components'
    });

    const hardwareIssues = detectHardwareIssues();
    if (hardwareIssues.length > 0) {
      diagnosticFlow[2].status = 'failed';
      diagnosticFlow[2].details = `Hardware issues detected: ${hardwareIssues.length} faults`;
      
      // Determine primary hardware issue
      const primaryIssue = hardwareIssues.sort((a, b) => b.severityScore - a.severityScore)[0];
      definitiveRootCause = {
        type: 'hardware',
        category: primaryIssue.category,
        description: primaryIssue.description,
        issues: hardwareIssues,
        confidence: Math.min(95, primaryIssue.severityScore * 20)
      };
      confidence = definitiveRootCause.confidence;
      
      hardwareIssues.forEach(issue => {
        recommendations.push(issue.recommendation);
      });
    } else {
      diagnosticFlow[2].status = 'passed';
      diagnosticFlow[2].details = 'All hardware components operating normally';
      confidence += 25;
    }

    // Step 4: System Integration Check
    diagnosticFlow.push({
      step: 4,
      system: 'integration',
      check: 'System Integration',
      status: 'checking',
      details: 'Checking component interactions and system behavior'
    });

    const integrationIssues = detectIntegrationIssues();
    if (integrationIssues.length > 0 && !definitiveRootCause) {
      diagnosticFlow[3].status = 'failed';
      diagnosticFlow[3].details = `Integration issues detected: ${integrationIssues.length} patterns`;
      definitiveRootCause = {
        type: 'integration',
        category: 'system_interaction',
        description: 'Multiple system interaction issues detected',
        issues: integrationIssues,
        confidence: 75
      };
      confidence = 75;
      
      integrationIssues.forEach(issue => {
        recommendations.push(issue.recommendation);
      });
    } else {
      diagnosticFlow[3].status = 'passed';
      diagnosticFlow[3].details = 'System integration normal';
      confidence += 25;
    }

    // If no issues found
    if (!definitiveRootCause) {
      definitiveRootCause = {
        type: 'normal',
        category: 'optimal_operation',
        description: 'All systems operating within normal parameters',
        issues: [],
        confidence: 95
      };
      confidence = 95;
      recommendations.push('Continue routine monitoring operations');
      recommendations.push('Schedule preventive maintenance as planned');
    }

    return { diagnosticFlow, definitiveRootCause, confidence, recommendations };
  };

  const detectSoftwareIssues = () => {
    const issues = [];
    const recentData = dataHistory.slice(-10);

    // Check for control signal anomalies
    const controlSignals = recentData.map(d => d.controlSignal);
    const controlVariance = Math.max(...controlSignals) - Math.min(...controlSignals);
    if (controlVariance > 50) {
      issues.push('Erratic control signal behavior detected');
    }

    // Check for parameter mismatches
    const hasParameterMismatch = recentData.some(d => d.parameterMismatch);
    if (hasParameterMismatch) {
      issues.push('Control parameter configuration mismatch');
    }

    // Check for command errors
    const hasCommandError = recentData.some(d => d.commandError);
    if (hasCommandError) {
      issues.push('Invalid control commands detected');
    }

    // Check setpoint tracking
    const avgRPMDeviation = recentData.reduce((sum, d) => sum + Math.abs(d.rpm - d.setpoint), 0) / recentData.length;
    if (avgRPMDeviation > 50) {
      issues.push('Poor setpoint tracking performance');
    }

    return issues;
  };

  const detectSensorIssues = () => {
    const issues = [];
    const recentData = dataHistory.slice(-10);

    // Check for sensor noise/fluctuation
    const sensors = ['temperature', 'vibration', 'current', 'rpm'];
    sensors.forEach(sensor => {
      const values = recentData.map(d => d[sensor]);
      const variance = Math.max(...values) - Math.min(...values);
      const avgValue = values.reduce((sum, val) => sum + val, 0) / values.length;
      
      // Define reasonable variance thresholds for each sensor
      const varianceThresholds = {
        temperature: 10,
        vibration: 1.0,
        current: 1.5,
        rpm: 100
      };

      if (variance > varianceThresholds[sensor]) {
        issues.push(`Excessive ${sensor} sensor fluctuations detected`);
      }

      // Check for stuck sensor values
      if (variance === 0 && recentData.length > 5) {
        issues.push(`Potential ${sensor} sensor stuck value`);
      }
    });

    return issues;
  };

  const detectHardwareIssues = () => {
    const issues = [];
    const recentData = dataHistory.slice(-15);

    // Temperature analysis
    const avgTemp = recentData.reduce((sum, d) => sum + d.temperature, 0) / recentData.length;
    if (avgTemp > 80) {
      issues.push({
        category: 'cooling',
        description: 'Sustained elevated operating temperature',
        severityScore: avgTemp > 85 ? 1.0 : 0.7,
        recommendation: 'Inspect cooling system and clean ventilation paths'
      });
    }

    // Vibration analysis
    const avgVibration = recentData.reduce((sum, d) => sum + d.vibration, 0) / recentData.length;
    if (avgVibration > 2.5) {
      issues.push({
        category: 'mechanical',
        description: 'Abnormal vibration patterns detected',
        severityScore: avgVibration > 3.0 ? 0.9 : 0.6,
        recommendation: 'Check mechanical alignment and bearing condition'
      });
    }

    // Current analysis
    const avgCurrent = recentData.reduce((sum, d) => sum + d.current, 0) / recentData.length;
    if (avgCurrent > 5.0) {
      issues.push({
        category: 'electrical',
        description: 'Elevated current consumption',
        severityScore: avgCurrent > 5.5 ? 0.8 : 0.5,
        recommendation: 'Verify motor load and check for mechanical binding'
      });
    }

    // Efficiency analysis
    const avgEfficiency = recentData.reduce((sum, d) => sum + d.efficiency, 0) / recentData.length;
    if (avgEfficiency < 93) {
      issues.push({
        category: 'performance',
        description: 'Reduced operational efficiency',
        severityScore: 0.4,
        recommendation: 'Schedule performance optimization maintenance'
      });
    }

    return issues;
  };

  const detectIntegrationIssues = () => {
    const issues = [];
    const recentData = dataHistory.slice(-20);

    // Check for correlated issues
    const highTempAndVibration = recentData.filter(d => d.temperature > 78 && d.vibration > 2.3).length;
    if (highTempAndVibration > recentData.length * 0.6) {
      issues.push({
        category: 'correlation',
        description: 'Temperature and vibration correlation suggests systemic issue',
        recommendation: 'Comprehensive mechanical and thermal analysis required'
      });
    }

    // Check for efficiency degradation with other parameters
    const lowEfficiencyWithIssues = recentData.filter(d => 
      d.efficiency < 92 && (d.temperature > 77 || d.vibration > 2.2)
    ).length;
    if (lowEfficiencyWithIssues > recentData.length * 0.5) {
      issues.push({
        category: 'performance',
        description: 'Multiple parameter degradation affecting efficiency',
        recommendation: 'System-wide performance review recommended'
      });
    }

    return issues;
  };

  const analysis = performDiagnosticAnalysis();

  const getStatusColor = (status) => {
    switch (status) {
      case 'passed': return 'text-green-400 bg-gray-800 border-green-500/30';
      case 'failed': return 'text-red-400 bg-gray-800 border-red-500/30';
      case 'checking': return 'text-blue-400 bg-gray-800 border-blue-500/30';
      default: return 'text-gray-300 bg-gray-800 border-gray-600';
    }
  };

  const getSystemIcon = (system) => {
    const icons = {
      software: '💻',
      sensors: '📊',
      hardware: '⚙️',
      integration: '🔄'
    };
    return icons[system] || '🔍';
  };

  const getRootCauseColor = (type) => {
    switch (type) {
      case 'software': return 'bg-gray-800 border-red-500/30 text-red-400';
      case 'sensors': return 'bg-gray-800 border-yellow-500/30 text-yellow-400';
      case 'hardware': return 'bg-gray-800 border-blue-500/30 text-blue-400';
      case 'integration': return 'bg-gray-800 border-purple-500/30 text-purple-400';
      case 'normal': return 'bg-gray-800 border-green-500/30 text-green-400';
      default: return 'bg-gray-800 border-gray-600 text-gray-300';
    }
  };

  return (
    <div className="bg-gray-900 rounded-lg shadow-xl p-6 border border-gray-700 h-full">
      <h2 className="text-2xl font-semibold text-white mb-4">
        Diagnostic Root Cause Analysis
      </h2>

      {/* Diagnostic Flow */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-200 mb-3">Diagnostic Flow</h3>
        <div className="space-y-3">
          {analysis.diagnosticFlow.map((step) => (
            <div
              key={step.step}
              className={`p-3 rounded-lg border ${getStatusColor(step.status)} flex items-start space-x-3`}
            >
              <span className="text-lg">{getSystemIcon(step.system)}</span>
              <div className="flex-1">
                <div className="flex justify-between items-start">
                  <span className="font-semibold text-gray-200">{step.check}</span>
                  <span className={`text-sm px-2 py-1 rounded-full ${
                    step.status === 'passed' ? 'bg-green-500 text-white' :
                    step.status === 'failed' ? 'bg-red-500 text-white' :
                    'bg-blue-500 text-white'
                  }`}>
                    {step.status.charAt(0).toUpperCase() + step.status.slice(1)}
                  </span>
                </div>
                <p className="text-sm mt-1 text-gray-400">{step.details}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Definitive Root Cause */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-200 mb-3">Root Cause Identification</h3>
        {analysis.definitiveRootCause ? (
          <div className={`p-4 rounded-lg border ${getRootCauseColor(analysis.definitiveRootCause.type)}`}>
            <div className="flex justify-between items-start mb-2">
              <span className="font-semibold text-lg capitalize">
                {analysis.definitiveRootCause.type} Issue
              </span>
              <span className="bg-gray-700 text-white px-2 py-1 rounded text-sm border border-gray-600">
                {analysis.confidence}% Confidence
              </span>
            </div>
            <p className="font-semibold mb-2 text-gray-200">{analysis.definitiveRootCause.description}</p>
            <p className="text-sm capitalize mb-2 text-gray-400">
              Category: <span className="font-semibold text-gray-200">{analysis.definitiveRootCause.category.replace(/_/g, ' ')}</span>
            </p>
            
            {analysis.definitiveRootCause.issues.length > 0 && (
              <div className="mt-3">
                <p className="text-sm font-semibold mb-1 text-gray-300">Specific Issues:</p>
                <ul className="text-sm space-y-1 text-gray-400">
                  {analysis.definitiveRootCause.issues.slice(0, 3).map((issue, index) => (
                    <li key={index} className="flex items-start">
                      <span className="mr-2">•</span>
                      <span>{typeof issue === 'string' ? issue : issue.description}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center text-gray-500 py-4 border-2 border-dashed border-gray-600 rounded-lg bg-gray-800">
            Analyzing system data...
          </div>
        )}
      </div>

      {/* Recommendations */}
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-gray-200 mb-3">
          Recommended Actions
        </h3>
        {analysis.recommendations.length > 0 ? (
          <div className="space-y-2">
            {analysis.recommendations.map((recommendation, index) => (
              <div key={index} className="flex items-start space-x-2 p-2 bg-gray-800 rounded-lg border border-green-500/30">
                <span className="text-green-400 mt-1">✓</span>
                <span className="text-sm text-green-400">{recommendation}</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center text-gray-500 py-3">
            No specific actions required
          </div>
        )}
      </div>

      {/* Analysis Summary */}
      <div className="mt-4 pt-4 border-t border-gray-700">
        <div className="flex justify-between text-sm text-gray-400">
          <span>Diagnostic Steps Completed:</span>
          <span className="font-semibold text-white">{analysis.diagnosticFlow.length}</span>
        </div>
        <div className="flex justify-between text-sm text-gray-400 mt-1">
          <span>Data Points Analyzed:</span>
          <span className="font-semibold text-white">{dataHistory.length}</span>
        </div>
      </div>
    </div>
  );
};

export default RootCauseAnalysis;