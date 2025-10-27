class DataSimulator {
  constructor() {
    this.machineState = {
      temperature: 75,
      vibration: 2.1,
      current: 4.5,
      rpm: 1450,
      status: 'running',
      efficiency: 94.5,
      timestamp: new Date(),
      // Software control parameters
      controlSignal: 100,
      setpoint: 1450,
      parameterMismatch: false,
      commandError: false,
      softwareFault: false
    };

    // Complete operating thresholds with MIN and MAX values
    this.thresholds = {
      temperature: { 
        min: 50,     // NEW: Minimum temperature
        max: 85, 
        critical_min: 40,  // NEW: Critical minimum temperature
        critical_max: 90   // Critical maximum temperature
      },
      vibration: { 
        min: 0.5,    // NEW: Minimum vibration
        max: 3.0, 
        critical_min: 0.1,  // NEW: Critical minimum vibration
        critical_max: 4.0   // Critical maximum vibration
      },
      current: { 
        min: 3.0,    // NEW: Minimum current
        max: 6.0, 
        critical_min: 2.0,  // NEW: Critical minimum current
        critical_max: 7.0   // Critical maximum current
      },
      rpm: { 
        min: 1400,   // Already had min
        max: 1500, 
        critical_min: 1200, // NEW: Critical minimum RPM
        critical_max: 1600  // NEW: Critical maximum RPM
      },
      efficiency: {
        min: 90,     // NEW: Minimum efficiency
        max: 97,     // NEW: Maximum efficiency
        critical_min: 85,   // NEW: Critical minimum efficiency
        critical_max: 99    // NEW: Critical maximum efficiency
      }
    };
    
    this.faultLog = [];
    this.dataHistory = [];
    this.isFaultActive = false;
    this.isAutoStopped = false;
    this.softwareFaultTypes = [
      'parameter_mismatch',
      'command_error', 
      'control_signal_fault',
      'setpoint_deviation'
    ];
  }

  reset() {
    this.machineState = {
      temperature: 75,
      vibration: 2.1,
      current: 4.5,
      rpm: 1450,
      status: 'running',
      efficiency: 94.5,
      timestamp: new Date(),
      controlSignal: 100,
      setpoint: 1450,
      parameterMismatch: false,
      commandError: false,
      softwareFault: false
    };
    
    this.faultLog = [];
    this.dataHistory = [];
    this.isFaultActive = false;
    this.isAutoStopped = false;
    
    console.log('System reset - all data cleared');
    return this.machineState;
  }

  generateData() {
    // If system is auto-stopped due to critical fault, don't generate new data
    if (this.isAutoStopped) {
      return { 
        ...this.machineState, 
        fault: [{ 
          type: 'system_halted', 
          message: 'SYSTEM HALTED - Critical fault detected', 
          severity: 'critical' 
        }] 
      };
    }

    // Normal operation fluctuations with minimum boundaries
    this.machineState.temperature = this._fluctuate(this.machineState.temperature, 0.5, 65, 80);
    this.machineState.vibration = this._fluctuate(this.machineState.vibration, 0.1, 1.5, 2.5);
    this.machineState.current = this._fluctuate(this.machineState.current, 0.1, 4.0, 5.0);
    this.machineState.rpm = this._fluctuate(this.machineState.rpm, 5, 1440, 1460);
    this.machineState.efficiency = this._fluctuate(this.machineState.efficiency, 0.2, 92, 96);
    
    // Software control simulation
    this.machineState.controlSignal = 100 + (Math.random() - 0.5) * 5;
    this.machineState.setpoint = 1450;
    
    this.machineState.timestamp = new Date();
    
    // Occasionally introduce faults (4% chance when no active fault)
    if (!this.isFaultActive && Math.random() < 0.04) {
      // 30% chance of software fault, 70% hardware fault
      if (Math.random() < 0.3) {
        this.introduceSoftwareFault();
      } else {
        this.introduceHardwareFault();
      }
    }
    
    // If fault is active, occasionally resolve it (8% chance)
    if (this.isFaultActive && Math.random() < 0.08) {
      this.resolveFault();
    }
    
    // Check for all types of faults
    const fault = this.detectAllFaults();
    
    // Check for critical faults and auto-stop
    if (fault && fault.some(f => f.severity === 'critical')) {
      this.autoStopSystem(fault);
    }
    
    // Store data point
    const dataPoint = { ...this.machineState, fault };
    this.dataHistory.push(dataPoint);
    
    // Keep only last 100 data points
    if (this.dataHistory.length > 100) {
      this.dataHistory.shift();
    }
    
    return dataPoint;
  }

  autoStopSystem(criticalFaults) {
    this.isAutoStopped = true;
    this.machineState.status = 'emergency_stop';
    this.machineState.rpm = 0;
    this.machineState.current = 0;
    
    const stopEvent = {
      type: 'emergency_stop',
      category: 'safety',
      timestamp: new Date(),
      severity: 'critical',
      message: 'AUTOMATIC SHUTDOWN: Critical fault detected - System halted for safety',
      resolved: false,
      triggerFaults: criticalFaults.map(f => f.type)
    };
    
    this.faultLog.unshift(stopEvent);
    console.log('SYSTEM AUTO-STOPPED due to critical faults:', criticalFaults);
  }

  restartSystem() {
    if (this.isAutoStopped) {
      this.isAutoStopped = false;
      this.machineState.status = 'running';
      this.machineState.rpm = 1450;
      this.machineState.current = 4.5;
      
      const restartEvent = {
        type: 'system_restart',
        category: 'operation',
        timestamp: new Date(),
        severity: 'info',
        message: 'System manually restarted after automatic shutdown',
        resolved: true
      };
      
      this.faultLog.unshift(restartEvent);
      console.log('System manually restarted');
    }
  }

  introduceSoftwareFault() {
    const randomFault = this.softwareFaultTypes[Math.floor(Math.random() * this.softwareFaultTypes.length)];
    this.isFaultActive = true;
    this.machineState.softwareFault = true;
    
    switch(randomFault) {
      case 'parameter_mismatch':
        this.machineState.parameterMismatch = true;
        this.machineState.controlSignal = 50 + Math.random() * 100;
        break;
      case 'command_error':
        this.machineState.commandError = true;
        this.machineState.rpm = 1200 + Math.random() * 600;
        break;
      case 'control_signal_fault':
        this.machineState.controlSignal = 0;
        this.machineState.rpm = 1000 + Math.random() * 500;
        break;
      case 'setpoint_deviation':
        this.machineState.setpoint = 1600;
        this.machineState.rpm = 1550 + Math.random() * 100;
        break;
    }
    
    const faultEvent = {
      type: randomFault,
      category: 'software',
      timestamp: new Date(),
      severity: 'high',
      message: this.getFaultMessage(randomFault),
      resolved: false
    };
    
    this.faultLog.unshift(faultEvent);
    console.log('Software fault introduced:', faultEvent);
  }

  introduceHardwareFault() {
    const hardwareFaultTypes = [
      'overheating',
      'underheating',      // NEW: Low temperature fault
      'high_vibration', 
      'low_vibration',     // NEW: Low vibration fault
      'current_surge',
      'current_drop',      // NEW: Low current fault
      'rpm_fluctuation_high',
      'rpm_fluctuation_low', // NEW: Low RPM fault
      'bearing_wear',
      'efficiency_drop'    // NEW: Efficiency fault
    ];
    
    const randomFault = hardwareFaultTypes[Math.floor(Math.random() * hardwareFaultTypes.length)];
    this.isFaultActive = true;
    this.machineState.softwareFault = false;
    
    switch(randomFault) {
      case 'overheating':
        this.machineState.temperature = 95 + Math.random() * 10;
        break;
      case 'underheating':
        this.machineState.temperature = 35 + Math.random() * 10; // Too cold
        break;
      case 'high_vibration':
        this.machineState.vibration = 4.5 + Math.random() * 2;
        break;
      case 'low_vibration':
        this.machineState.vibration = 0.2 + Math.random() * 0.3; // Too little vibration
        break;
      case 'current_surge':
        this.machineState.current = 8.0 + Math.random() * 3;
        break;
      case 'current_drop':
        this.machineState.current = 1.5 + Math.random() * 1.0; // Too little current
        break;
      case 'rpm_fluctuation_high':
        this.machineState.rpm = 1650 + Math.random() * 100; // Too high RPM
        break;
      case 'rpm_fluctuation_low':
        this.machineState.rpm = 1150 + Math.random() * 100; // Too low RPM
        break;
      case 'bearing_wear':
        this.machineState.vibration = 3.2 + Math.random() * 1;
        this.machineState.temperature += 5;
        break;
      case 'efficiency_drop':
        this.machineState.efficiency = 80 + Math.random() * 8; // Low efficiency
        break;
    }
    
    const faultEvent = {
      type: randomFault,
      category: 'hardware',
      timestamp: new Date(),
      severity: this.getFaultSeverity(randomFault),
      message: this.getFaultMessage(randomFault),
      resolved: false
    };
    
    this.faultLog.unshift(faultEvent);
    console.log('Hardware fault introduced:', faultEvent);
  }

  getFaultSeverity(faultType) {
    const { temperature, vibration, current, rpm, efficiency } = this.machineState;
    
    switch(faultType) {
      case 'overheating':
        return temperature > 95 ? 'critical' : 'high';
      case 'underheating':
        return temperature < 35 ? 'critical' : 'high';
      case 'high_vibration':
        return vibration > 4.5 ? 'critical' : 'high';
      case 'low_vibration':
        return vibration < 0.2 ? 'critical' : 'high';
      case 'current_surge':
        return current > 8.0 ? 'critical' : 'high';
      case 'current_drop':
        return current < 1.0 ? 'critical' : 'high';
      case 'rpm_fluctuation_high':
        return rpm > 1700 ? 'critical' : 'high';
      case 'rpm_fluctuation_low':
        return rpm < 1100 ? 'critical' : 'high';
      case 'efficiency_drop':
        return efficiency < 75 ? 'critical' : 'high';
      default:
        return 'high';
    }
  }

  resolveFault() {
    this.isFaultActive = false;
    this.machineState.softwareFault = false;
    this.machineState.parameterMismatch = false;
    this.machineState.commandError = false;
    
    // Reset to normal operating ranges
    this.machineState.temperature = 75;
    this.machineState.vibration = 2.1;
    this.machineState.current = 4.5;
    this.machineState.rpm = 1450;
    this.machineState.efficiency = 94.5;
    this.machineState.controlSignal = 100;
    this.machineState.setpoint = 1450;
    
    // Mark the latest unresolved fault as resolved
    const unresolvedFault = this.faultLog.find(fault => !fault.resolved);
    if (unresolvedFault) {
      unresolvedFault.resolved = true;
      unresolvedFault.resolvedAt = new Date();
    }
  }

  detectAllFaults() {
    const faults = [];
    
    // Step 1: Check for Software/Control Faults First
    const softwareFaults = this.detectSoftwareFaults();
    if (softwareFaults.length > 0) {
      faults.push(...softwareFaults);
      return faults;
    }
    
    // Step 2: Only check hardware if no software faults
    const hardwareFaults = this.detectHardwareFaults();
    faults.push(...hardwareFaults);
    
    return faults.length > 0 ? faults : null;
  }

  detectSoftwareFaults() {
    const faults = [];
    const { controlSignal, setpoint, rpm, parameterMismatch, commandError } = this.machineState;

    if (parameterMismatch) {
      faults.push({
        type: 'parameter_mismatch',
        category: 'software',
        message: 'Software Error: Control parameter mismatch detected',
        severity: 'high',
        rootCause: 'software_configuration'
      });
    }

    if (commandError) {
      faults.push({
        type: 'command_error',
        category: 'software',
        message: 'Software Error: Invalid control command received',
        severity: 'high',
        rootCause: 'software_command'
      });
    }

    if (controlSignal < 10 || controlSignal > 190) {
      faults.push({
        type: 'control_signal_fault',
        category: 'software',
        message: 'Software Error: Control signal out of valid range',
        severity: 'critical',
        rootCause: 'software_control'
      });
    }

    const rpmDeviation = Math.abs(rpm - setpoint);
    if (rpmDeviation > 100 && !commandError) {
      faults.push({
        type: 'setpoint_deviation',
        category: 'software',
        message: 'Software Error: RPM significantly deviates from setpoint',
        severity: 'high',
        rootCause: 'software_setpoint'
      });
    }

    return faults;
  }

  detectHardwareFaults() {
    const { temperature, vibration, current, rpm, efficiency } = this.machineState;
    const faults = [];

    // Temperature checks (MIN and MAX)
    if (temperature > this.thresholds.temperature.critical_max) {
      faults.push({
        type: 'critical_temperature_high',
        category: 'hardware',
        message: `CRITICAL: Motor overheating (${temperature.toFixed(1)}°C) - Immediate shutdown required`,
        severity: 'critical',
        rootCause: 'cooling_system_failure'
      });
    } else if (temperature > this.thresholds.temperature.max) {
      faults.push({
        type: 'high_temperature',
        category: 'hardware',
        message: `Warning: Temperature above normal range (${temperature.toFixed(1)}°C)`,
        severity: 'warning',
        rootCause: 'insufficient_cooling'
      });
    } else if (temperature < this.thresholds.temperature.critical_min) {
      faults.push({
        type: 'critical_temperature_low',
        category: 'hardware',
        message: `CRITICAL: Motor underheating (${temperature.toFixed(1)}°C) - Risk of condensation`,
        severity: 'critical',
        rootCause: 'heating_system_failure'
      });
    } else if (temperature < this.thresholds.temperature.min) {
      faults.push({
        type: 'low_temperature',
        category: 'hardware',
        message: `Warning: Temperature below normal range (${temperature.toFixed(1)}°C)`,
        severity: 'warning',
        rootCause: 'ambient_temperature_low'
      });
    }

    // Vibration checks (MIN and MAX)
    if (vibration > this.thresholds.vibration.critical_max) {
      faults.push({
        type: 'critical_vibration_high',
        category: 'hardware',
        message: `CRITICAL: Excessive vibration (${vibration.toFixed(2)} mm/s) - Risk of mechanical failure`,
        severity: 'critical',
        rootCause: 'mechanical_bearing_failure'
      });
    } else if (vibration > this.thresholds.vibration.max) {
      faults.push({
        type: 'high_vibration',
        category: 'hardware',
        message: `Warning: Vibration above normal range (${vibration.toFixed(2)} mm/s)`,
        severity: 'warning',
        rootCause: 'mechanical_misalignment'
      });
    } else if (vibration < this.thresholds.vibration.critical_min) {
      faults.push({
        type: 'critical_vibration_low',
        category: 'hardware',
        message: `CRITICAL: Insufficient vibration (${vibration.toFixed(2)} mm/s) - Motor may be stalled`,
        severity: 'critical',
        rootCause: 'motor_stall_or_disconnection'
      });
    } else if (vibration < this.thresholds.vibration.min) {
      faults.push({
        type: 'low_vibration',
        category: 'hardware',
        message: `Warning: Vibration below normal range (${vibration.toFixed(2)} mm/s)`,
        severity: 'warning',
        rootCause: 'reduced_mechanical_load'
      });
    }

    // Current checks (MIN and MAX)
    if (current > this.thresholds.current.critical_max) {
      faults.push({
        type: 'critical_current_high',
        category: 'hardware',
        message: `CRITICAL: Current surge (${current.toFixed(1)}A) - Electrical overload`,
        severity: 'critical',
        rootCause: 'electrical_overload'
      });
    } else if (current > this.thresholds.current.max) {
      faults.push({
        type: 'high_current',
        category: 'hardware',
        message: `Warning: Current above normal range (${current.toFixed(1)}A)`,
        severity: 'warning',
        rootCause: 'increased_mechanical_load'
      });
    } else if (current < this.thresholds.current.critical_min) {
      faults.push({
        type: 'critical_current_low',
        category: 'hardware',
        message: `CRITICAL: Current drop (${current.toFixed(1)}A) - Motor may be disconnected`,
        severity: 'critical',
        rootCause: 'power_supply_issue'
      });
    } else if (current < this.thresholds.current.min) {
      faults.push({
        type: 'low_current',
        category: 'hardware',
        message: `Warning: Current below normal range (${current.toFixed(1)}A)`,
        severity: 'warning',
        rootCause: 'reduced_mechanical_load'
      });
    }

    // RPM checks (MIN and MAX)
    if (rpm > this.thresholds.rpm.critical_max) {
      faults.push({
        type: 'critical_rpm_high',
        category: 'hardware',
        message: `CRITICAL: RPM too high (${rpm.toFixed(0)} RPM) - Overspeed danger`,
        severity: 'critical',
        rootCause: 'control_system_failure'
      });
    } else if (rpm > this.thresholds.rpm.max) {
      faults.push({
        type: 'high_rpm',
        category: 'hardware',
        message: `Warning: RPM above normal range (${rpm.toFixed(0)} RPM)`,
        severity: 'warning',
        rootCause: 'control_parameter_issue'
      });
    } else if (rpm < this.thresholds.rpm.critical_min) {
      faults.push({
        type: 'critical_rpm_low',
        category: 'hardware',
        message: `CRITICAL: RPM too low (${rpm.toFixed(0)} RPM) - Stalling risk`,
        severity: 'critical',
        rootCause: 'mechanical_blockage'
      });
    } else if (rpm < this.thresholds.rpm.min) {
      faults.push({
        type: 'low_rpm',
        category: 'hardware',
        message: `Warning: RPM below normal range (${rpm.toFixed(0)} RPM)`,
        severity: 'warning',
        rootCause: 'drive_system_issue'
      });
    }

    // Efficiency checks (MIN only - higher efficiency is good)
    if (efficiency < this.thresholds.efficiency.critical_min) {
      faults.push({
        type: 'critical_efficiency_low',
        category: 'performance',
        message: `CRITICAL: Efficiency critically low (${efficiency.toFixed(1)}%) - System wasting energy`,
        severity: 'critical',
        rootCause: 'system_inefficiency'
      });
    } else if (efficiency < this.thresholds.efficiency.min) {
      faults.push({
        type: 'low_efficiency',
        category: 'performance',
        message: `Warning: Efficiency below normal range (${efficiency.toFixed(1)}%)`,
        severity: 'warning',
        rootCause: 'suboptimal_operation'
      });
    }

    return faults;
  }

  getFaultMessage(faultType) {
    const messages = {
      // Software faults
      parameter_mismatch: 'Control parameter mismatch - check software configuration',
      command_error: 'Invalid control command received - verify command sequence',
      control_signal_fault: 'Control signal anomaly - check PLC communication',
      setpoint_deviation: 'RPM deviation from setpoint - verify control algorithm',
      
      // Hardware faults - High values
      overheating: 'Motor temperature critically high - possible cooling system failure',
      high_vibration: 'Abnormal vibration levels - check bearing and alignment',
      current_surge: 'Current consumption surged - potential motor overload',
      rpm_fluctuation_high: 'RPM too high - check drive system and controls',
      
      // Hardware faults - Low values (NEW)
      underheating: 'Motor temperature too low - risk of condensation or heating system failure',
      low_vibration: 'Abnormally low vibration - motor may be stalled or disconnected',
      current_drop: 'Current consumption too low - check power supply and connections',
      rpm_fluctuation_low: 'RPM too low - potential mechanical blockage or drive issue',
      bearing_wear: 'Vibration pattern indicates potential bearing wear',
      efficiency_drop: 'System efficiency degraded - check for mechanical or electrical issues',
      
      // System events
      emergency_stop: 'Automatic safety shutdown activated',
      system_halted: 'System halted due to critical fault',
      system_restart: 'System manually restarted'
    };
    
    return messages[faultType] || 'Unknown fault detected';
  }

  getFaultLog() {
    return this.faultLog.slice(0, 10);
  }

  getDataHistory() {
    return this.dataHistory;
  }

  isSystemAutoStopped() {
    return this.isAutoStopped;
  }

  // NEW: Get threshold information for display
  getThresholds() {
    return this.thresholds;
  }

  _fluctuate(value, range, min, max) {
    let newValue = value + (Math.random() - 0.5) * range * 2;
    return Math.min(Math.max(newValue, min), max);
  }
}

// Create a singleton instance
export default new DataSimulator();