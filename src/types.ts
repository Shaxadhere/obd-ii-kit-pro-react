import { PID_COMMANDS } from './constants/pids';

// ─── Connection Status ────────────────────────────────────────────────────────

export type OBDStatus =
  | 'idle'
  | 'connecting'
  | 'connected'
  | 'disconnected'
  | 'error';

// ─── Transport Selection ──────────────────────────────────────────────────────

export type OBDTransportMode = 'bluetooth' | 'socket';

export interface OBDSocketOptions {
  /** IP/hostname of the OBD-II TCP server or simulator. Default: '192.168.0.10' */
  host: string;
  /** TCP port. Default: 35000 */
  port: number;
}

// ─── PID Keys ─────────────────────────────────────────────────────────────────

export type OBDPidKey = keyof typeof PID_COMMANDS;

// ─── Parsed Data Shape ────────────────────────────────────────────────────────

export interface OBDData {
  /** Engine revolutions per minute */
  rpm: number;
  /** Vehicle speed in km/h */
  speed: number;
  /** Estimated current gear (1-5) */
  gear: number | '-';
  /** Engine coolant temperature in °C */
  coolantTemp: number;
  /** Alias for coolantTemp */
  engineTemp: number;
  /** Throttle position as percentage (0-100) */
  throttle: number;
  /** Fuel tank level as percentage (0-100) */
  fuelLevel: number;
  /** Estimated range in km (fuelLevel * 5) */
  range: number;
  /** Calculated engine load as percentage (0-100) */
  engineLoad: number;
  /** Intake air temperature in °C */
  intakeTemp: number;
  /** Mass air flow in g/s */
  maf: number;
  /** Intake manifold absolute pressure in kPa */
  intakePressure: number;
  /** Ignition timing advance in degrees */
  timingAdvance: number;
  /** Engine run time in seconds since start */
  runtime: number;
  /** Ambient air temperature in °C */
  ambientTemp: number;
  /** Control module voltage in V */
  controlModuleVoltage: number;
  /** Fuel consumption rate in L/h */
  fuelRate: number;
  // Hybrid
  hybridBatterySOC: number;
  hybridBatteryCurrent: number;
  hybridBatteryVoltage: number;
  hybridBatteryTempA: number;
  hybridBatteryTempB: number;
  hybridInverterTemp: number;
  hybridMotorTemp: number;
  hybridSystemPower: number;
  // Extended
  evapPressure: number;
  baroPressure: number;
  oxygenSensor1: number;
  oxygenSensor2: number;
  oxygenSensor3: number;
  oxygenSensor4: number;
  fuelPressure: number;
  oilTemp: number;
  distanceMILOn: number;
}

// ─── useOBD Options ───────────────────────────────────────────────────────────

export interface UseOBDOptions {
  /**
   * Which PIDs to poll. Use OBD_PID constants.
   * @example [OBD_PID.RPM, OBD_PID.SPEED]
   */
  pids: OBDPidKey[];

  /** Transport to use: 'bluetooth' (real device) or 'socket' (simulator/TCP). Default: 'bluetooth' */
  transport?: OBDTransportMode;

  /**
   * Socket connection options — required when transport is 'socket'.
   */
  socket?: OBDSocketOptions;

  /**
   * How often (in ms) to poll all requested PIDs. Default: 1000
   * Lower values give more real-time data but may overwhelm slow adapters.
   */
  interval?: number;

  /**
   * Auto-connect on mount. Only works with 'socket' transport (no device selection needed).
   * Default: false
   */
  autoConnect?: boolean;

  /** Print verbose OBD debug logs to the console. Default: false */
  debug?: boolean;

  /** Called whenever any requested PID value updates */
  onData?: (data: OBDData) => void;
  /** Called on connection established */
  onConnect?: () => void;
  /** Called on disconnection */
  onDisconnect?: () => void;
  /** Called on error */
  onError?: (error: Error) => void;
}

// ─── useOBD Return ────────────────────────────────────────────────────────────

export interface UseOBDReturn {
  /** The latest parsed OBD data (only requested PIDs are populated) */
  data: OBDData;
  /** Connection status */
  status: OBDStatus;
  /** true when status === 'connected' */
  isConnected: boolean;
  /** Last error, if any */
  error: Error | null;
  /**
   * Connect to a Bluetooth device. Pass a BluetoothDevice for 'bluetooth' transport.
   * For 'socket' transport this is a no-op (use autoConnect or call connectSocket).
   */
  connectDevice: (device?: any) => Promise<void>;
  /** Disconnect and stop polling */
  disconnectDevice: () => Promise<void>;
  /** Send a raw OBD command string (e.g. 'ATZ', '010C') */
  sendCommand: (cmd: string) => void;
}

// ─── useOBDConnect Options ────────────────────────────────────────────────────

export interface UseOBDConnectOptions {
  transport?: OBDTransportMode;
  socket?: OBDSocketOptions;
  debug?: boolean;
  onConnect?: () => void;
  onDisconnect?: () => void;
  onData?: (raw: string) => void;
  onError?: (error: Error) => void;
}

export interface UseOBDConnectReturn {
  connectDevice: (device?: any) => Promise<void>;
  disconnectDevice: () => Promise<void>;
  status: OBDStatus;
  isConnected: boolean;
  error: Error | null;
}

// ─── useOBDPid Options ────────────────────────────────────────────────────────

export interface PidMetadata {
  label: string;
  unit: string;
}

export interface UseOBDPidReturn {
  value: number | string;
  unit: string;
  label: string;
}

// ─── OBDProvider Context ──────────────────────────────────────────────────────

export interface OBDContextValue extends UseOBDReturn {
  options: UseOBDOptions;
}
