import type { OBDPidKey, PidMetadata } from '../types';

/**
 * Developer-friendly OBD PID constants.
 *
 * @example
 * import { OBD_PID } from 'obd-ii-kit-pro-react';
 *
 * useOBD({ pids: [OBD_PID.RPM, OBD_PID.SPEED, OBD_PID.COOLANT_TEMP] });
 */
export const OBD_PID = {
  /** Engine revolutions per minute (RPM) */
  RPM: 'rpm' as const,
  /** Vehicle speed in km/h */
  SPEED: 'speed' as const,
  /** Engine coolant temperature in °C */
  COOLANT_TEMP: 'coolantTemp' as const,
  /** Intake air temperature in °C */
  INTAKE_TEMP: 'intakeTemp' as const,
  /** Throttle position percentage (0–100) */
  THROTTLE: 'throttle' as const,
  /** Calculated engine load percentage (0–100) */
  ENGINE_LOAD: 'engineLoad' as const,
  /** Fuel tank level percentage (0–100) */
  FUEL_LEVEL: 'fuelLevel' as const,
  /** Ignition timing advance in degrees before TDC */
  TIMING_ADVANCE: 'timingAdvance' as const,
  /** Engine run time in seconds since start */
  RUNTIME: 'runtime' as const,
  /** Ambient air temperature in °C */
  AMBIENT_TEMP: 'ambientTemp' as const,
  /** Intake manifold absolute pressure in kPa */
  INTAKE_PRESSURE: 'intakePressure' as const,
  /** Mass air flow rate in g/s */
  MAF: 'maf' as const,
  /** Control module (ECU) voltage in V */
  CONTROL_MODULE_VOLTAGE: 'controlModuleVoltage' as const,
  /** Fuel consumption rate in L/h */
  FUEL_RATE: 'fuelRate' as const,

  // ── Hybrid / EV ─────────────────────────────────────────────────────────────
  /** HV battery state of charge percentage */
  HYBRID_BATTERY_SOC: 'hybridBatterySOC' as const,
  /** HV battery current in A */
  HYBRID_BATTERY_CURRENT: 'hybridBatteryCurrent' as const,
  /** HV battery voltage in V */
  HYBRID_BATTERY_VOLTAGE: 'hybridBatteryVoltage' as const,
  /** HV battery temperature sensor A in °C */
  HYBRID_BATTERY_TEMP_A: 'hybridBatteryTempA' as const,
  /** HV battery temperature sensor B in °C */
  HYBRID_BATTERY_TEMP_B: 'hybridBatteryTempB' as const,
  /** Inverter temperature in °C */
  HYBRID_INVERTER_TEMP: 'hybridInverterTemp' as const,
  /** Hybrid motor temperature in °C */
  HYBRID_MOTOR_TEMP: 'hybridMotorTemp' as const,
  /** Hybrid system power output in kW */
  HYBRID_SYSTEM_POWER: 'hybridSystemPower' as const,

  // ── Extended / Optional ──────────────────────────────────────────────────────
  /** EVAP system vapour pressure */
  EVAP_PRESSURE: 'evapPressure' as const,
  /** Barometric pressure (shares PID with evapPressure on most adapters) */
  BARO_PRESSURE: 'baroPressure' as const,
  /** O2 sensor – bank 1, sensor 1 voltage in V */
  OXYGEN_SENSOR_1: 'oxygenSensor1' as const,
  /** O2 sensor – bank 1, sensor 2 voltage in V */
  OXYGEN_SENSOR_2: 'oxygenSensor2' as const,
  /** O2 sensor – bank 2, sensor 1 voltage in V */
  OXYGEN_SENSOR_3: 'oxygenSensor3' as const,
  /** O2 sensor – bank 2, sensor 2 voltage in V */
  OXYGEN_SENSOR_4: 'oxygenSensor4' as const,
  /** Fuel rail pressure in kPa */
  FUEL_PRESSURE: 'fuelPressure' as const,
  /** Engine oil temperature in °C */
  OIL_TEMP: 'oilTemp' as const,
  /** Distance traveled since MIL was turned on in km */
  DISTANCE_MIL_ON: 'distanceMILOn' as const,
} satisfies Record<string, OBDPidKey>;

/**
 * Human-readable metadata for each PID: label and unit string.
 * Used by useOBDPid to return display-ready info.
 */
export const PID_METADATA: Record<OBDPidKey, PidMetadata> = {
  rpm: { label: 'Engine RPM', unit: 'rpm' },
  speed: { label: 'Vehicle Speed', unit: 'km/h' },
  coolantTemp: { label: 'Coolant Temperature', unit: '°C' },
  intakeTemp: { label: 'Intake Air Temperature', unit: '°C' },
  throttle: { label: 'Throttle Position', unit: '%' },
  engineLoad: { label: 'Engine Load', unit: '%' },
  fuelLevel: { label: 'Fuel Level', unit: '%' },
  timingAdvance: { label: 'Timing Advance', unit: '° BTDC' },
  runtime: { label: 'Engine Runtime', unit: 's' },
  ambientTemp: { label: 'Ambient Temperature', unit: '°C' },
  intakePressure: { label: 'Intake Pressure', unit: 'kPa' },
  maf: { label: 'Mass Air Flow', unit: 'g/s' },
  controlModuleVoltage: { label: 'ECU Voltage', unit: 'V' },
  fuelRate: { label: 'Fuel Rate', unit: 'L/h' },
  hybridBatterySOC: { label: 'HV Battery SOC', unit: '%' },
  hybridBatteryCurrent: { label: 'HV Battery Current', unit: 'A' },
  hybridBatteryVoltage: { label: 'HV Battery Voltage', unit: 'V' },
  hybridBatteryTempA: { label: 'HV Battery Temp A', unit: '°C' },
  hybridBatteryTempB: { label: 'HV Battery Temp B', unit: '°C' },
  hybridInverterTemp: { label: 'Inverter Temperature', unit: '°C' },
  hybridMotorTemp: { label: 'Motor Temperature', unit: '°C' },
  hybridSystemPower: { label: 'Hybrid System Power', unit: 'kW' },
  evapPressure: { label: 'EVAP Pressure', unit: 'Pa' },
  baroPressure: { label: 'Barometric Pressure', unit: 'kPa' },
  oxygenSensor1: { label: 'O2 Sensor 1', unit: 'V' },
  oxygenSensor2: { label: 'O2 Sensor 2', unit: 'V' },
  oxygenSensor3: { label: 'O2 Sensor 3', unit: 'V' },
  oxygenSensor4: { label: 'O2 Sensor 4', unit: 'V' },
  fuelPressure: { label: 'Fuel Pressure', unit: 'kPa' },
  oilTemp: { label: 'Oil Temperature', unit: '°C' },
  distanceMILOn: { label: 'Distance with MIL On', unit: 'km' },
};
