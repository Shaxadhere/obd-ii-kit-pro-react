import React from 'react';

/**
 * Raw PID command hex strings mapped to their friendly names.
 * Used internally to construct the polling write commands.
 */
declare const PID_COMMANDS: {
    readonly rpm: "010C";
    readonly speed: "010D";
    readonly coolantTemp: "0105";
    readonly intakeTemp: "010F";
    readonly throttle: "0111";
    readonly engineLoad: "0104";
    readonly fuelLevel: "012F";
    readonly timingAdvance: "010E";
    readonly runtime: "011F";
    readonly ambientTemp: "0146";
    readonly intakePressure: "010B";
    readonly maf: "0110";
    readonly controlModuleVoltage: "0142";
    readonly fuelRate: "015E";
    readonly hybridBatterySOC: "0121";
    readonly hybridBatteryCurrent: "0151";
    readonly hybridBatteryVoltage: "0152";
    readonly hybridBatteryTempA: "0153";
    readonly hybridBatteryTempB: "0154";
    readonly hybridInverterTemp: "0155";
    readonly hybridMotorTemp: "0156";
    readonly hybridSystemPower: "0157";
    readonly evapPressure: "0133";
    readonly baroPressure: "0133";
    readonly oxygenSensor1: "0114";
    readonly oxygenSensor2: "0117";
    readonly oxygenSensor3: "011A";
    readonly oxygenSensor4: "011D";
    readonly fuelPressure: "010A";
    readonly oilTemp: "015C";
    readonly distanceMILOn: "0131";
};

type OBDStatus = 'idle' | 'connecting' | 'connected' | 'disconnected' | 'error';
type OBDTransportMode = 'bluetooth' | 'socket';
interface OBDSocketOptions {
    /** IP/hostname of the OBD-II TCP server or simulator. Default: '192.168.0.10' */
    host: string;
    /** TCP port. Default: 35000 */
    port: number;
}
type OBDPidKey = keyof typeof PID_COMMANDS;
interface OBDData {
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
    hybridBatterySOC: number;
    hybridBatteryCurrent: number;
    hybridBatteryVoltage: number;
    hybridBatteryTempA: number;
    hybridBatteryTempB: number;
    hybridInverterTemp: number;
    hybridMotorTemp: number;
    hybridSystemPower: number;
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
interface UseOBDOptions {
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
interface UseOBDReturn {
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
interface UseOBDConnectOptions {
    transport?: OBDTransportMode;
    socket?: OBDSocketOptions;
    debug?: boolean;
    onConnect?: () => void;
    onDisconnect?: () => void;
    onData?: (raw: string) => void;
    onError?: (error: Error) => void;
}
interface UseOBDConnectReturn {
    connectDevice: (device?: any) => Promise<void>;
    disconnectDevice: () => Promise<void>;
    status: OBDStatus;
    isConnected: boolean;
    error: Error | null;
}
interface PidMetadata {
    label: string;
    unit: string;
}
interface UseOBDPidReturn {
    value: number | string;
    unit: string;
    label: string;
}
interface OBDContextValue extends UseOBDReturn {
    options: UseOBDOptions;
}

/**
 * useOBD — The main OBD-II data hook.
 *
 * Handles connection, PID polling at your chosen interval, response parsing,
 * and real-time state updates — all in one call.
 *
 * @example
 * const { data, status, connectDevice, disconnectDevice } = useOBD({
 *   pids: [OBD_PID.RPM, OBD_PID.SPEED, OBD_PID.COOLANT_TEMP],
 *   interval: 1000,
 *   transport: 'bluetooth',
 *   debug: true,
 * });
 */
declare function useOBD(options: UseOBDOptions): UseOBDReturn;

/**
 * useOBDConnect — Lightweight hook for connection lifecycle only.
 *
 * Use this when you want to control connect/disconnect separately from data
 * polling (e.g. in a settings screen), or when you manage the transport
 * yourself and just need raw data piped to a callback.
 *
 * @example
 * const { connectDevice, disconnectDevice, status } = useOBDConnect({
 *   transport: 'bluetooth',
 *   debug: true,
 *   onData: (raw) => console.log(raw),
 * });
 */
declare function useOBDConnect(options?: UseOBDConnectOptions): UseOBDConnectReturn;

/**
 * useOBDPid — Subscribe to a single OBD PID from the nearest OBDProvider.
 *
 * Returns the current value along with display metadata (label and unit).
 * Perfect for building individual gauge widgets without needing the full data object.
 *
 * Requires an `<OBDProvider>` ancestor.
 *
 * @example
 * // In a SpeedGauge component
 * const { value, unit, label } = useOBDPid(OBD_PID.SPEED);
 * // → { value: 72, unit: 'km/h', label: 'Vehicle Speed' }
 *
 * @example
 * // In an RPM widget
 * const { value, unit } = useOBDPid(OBD_PID.RPM);
 * // → { value: 1450, unit: 'rpm' }
 */
declare function useOBDPid(pid: OBDPidKey): UseOBDPidReturn;

/**
 * OBDContext — shared OBD state for the entire component tree.
 * Consume it directly or via useOBDContext() / useOBDPid().
 */
declare const OBDContext: React.Context<OBDContextValue | null>;
interface OBDProviderProps extends UseOBDOptions {
    children: React.ReactNode;
}
/**
 * OBDProvider — wrap your app (or a screen) once to share live OBD data
 * across the entire component tree without prop-drilling.
 *
 * All child components can then use `useOBDContext()` or `useOBDPid()`.
 *
 * @example
 * // App.tsx
 * <OBDProvider
 *   transport="socket"
 *   socket={{ host: '192.168.1.100', port: 35000 }}
 *   pids={[OBD_PID.RPM, OBD_PID.SPEED, OBD_PID.COOLANT_TEMP]}
 *   interval={500}
 *   autoConnect
 *   debug
 * >
 *   <YourApp />
 * </OBDProvider>
 *
 * // Anywhere in the tree
 * const { value } = useOBDPid(OBD_PID.RPM);
 * const { data, connectDevice } = useOBDContext();
 */
declare function OBDProvider({ children, ...obdOptions }: OBDProviderProps): React.JSX.Element;
/**
 * useOBDContext — access the full OBD state from the nearest OBDProvider.
 *
 * @example
 * const { data, status, connectDevice, disconnectDevice } = useOBDContext();
 */
declare function useOBDContext(): OBDContextValue;

/**
 * Developer-friendly OBD PID constants.
 *
 * @example
 * import { OBD_PID } from 'obd-ii-kit-pro-react';
 *
 * useOBD({ pids: [OBD_PID.RPM, OBD_PID.SPEED, OBD_PID.COOLANT_TEMP] });
 */
declare const OBD_PID: {
    /** Engine revolutions per minute (RPM) */
    RPM: "rpm";
    /** Vehicle speed in km/h */
    SPEED: "speed";
    /** Engine coolant temperature in °C */
    COOLANT_TEMP: "coolantTemp";
    /** Intake air temperature in °C */
    INTAKE_TEMP: "intakeTemp";
    /** Throttle position percentage (0–100) */
    THROTTLE: "throttle";
    /** Calculated engine load percentage (0–100) */
    ENGINE_LOAD: "engineLoad";
    /** Fuel tank level percentage (0–100) */
    FUEL_LEVEL: "fuelLevel";
    /** Ignition timing advance in degrees before TDC */
    TIMING_ADVANCE: "timingAdvance";
    /** Engine run time in seconds since start */
    RUNTIME: "runtime";
    /** Ambient air temperature in °C */
    AMBIENT_TEMP: "ambientTemp";
    /** Intake manifold absolute pressure in kPa */
    INTAKE_PRESSURE: "intakePressure";
    /** Mass air flow rate in g/s */
    MAF: "maf";
    /** Control module (ECU) voltage in V */
    CONTROL_MODULE_VOLTAGE: "controlModuleVoltage";
    /** Fuel consumption rate in L/h */
    FUEL_RATE: "fuelRate";
    /** HV battery state of charge percentage */
    HYBRID_BATTERY_SOC: "hybridBatterySOC";
    /** HV battery current in A */
    HYBRID_BATTERY_CURRENT: "hybridBatteryCurrent";
    /** HV battery voltage in V */
    HYBRID_BATTERY_VOLTAGE: "hybridBatteryVoltage";
    /** HV battery temperature sensor A in °C */
    HYBRID_BATTERY_TEMP_A: "hybridBatteryTempA";
    /** HV battery temperature sensor B in °C */
    HYBRID_BATTERY_TEMP_B: "hybridBatteryTempB";
    /** Inverter temperature in °C */
    HYBRID_INVERTER_TEMP: "hybridInverterTemp";
    /** Hybrid motor temperature in °C */
    HYBRID_MOTOR_TEMP: "hybridMotorTemp";
    /** Hybrid system power output in kW */
    HYBRID_SYSTEM_POWER: "hybridSystemPower";
    /** EVAP system vapour pressure */
    EVAP_PRESSURE: "evapPressure";
    /** Barometric pressure (shares PID with evapPressure on most adapters) */
    BARO_PRESSURE: "baroPressure";
    /** O2 sensor – bank 1, sensor 1 voltage in V */
    OXYGEN_SENSOR_1: "oxygenSensor1";
    /** O2 sensor – bank 1, sensor 2 voltage in V */
    OXYGEN_SENSOR_2: "oxygenSensor2";
    /** O2 sensor – bank 2, sensor 1 voltage in V */
    OXYGEN_SENSOR_3: "oxygenSensor3";
    /** O2 sensor – bank 2, sensor 2 voltage in V */
    OXYGEN_SENSOR_4: "oxygenSensor4";
    /** Fuel rail pressure in kPa */
    FUEL_PRESSURE: "fuelPressure";
    /** Engine oil temperature in °C */
    OIL_TEMP: "oilTemp";
    /** Distance traveled since MIL was turned on in km */
    DISTANCE_MIL_ON: "distanceMILOn";
};
/**
 * Human-readable metadata for each PID: label and unit string.
 * Used by useOBDPid to return display-ready info.
 */
declare const PID_METADATA: Record<OBDPidKey, PidMetadata>;

/**
 * ITransport — common interface that all OBD transport implementations must follow.
 *
 * This abstraction lets hooks stay transport-agnostic: swap between Bluetooth
 * and Socket by just providing a different transport instance.
 */
interface ITransport {
    /** Establish a connection. For Bluetooth, pass the BluetoothDevice. */
    connect(device?: any): Promise<void>;
    /** Gracefully disconnect and clean up all listeners. */
    disconnect(): Promise<void>;
    /** Write a raw string to the OBD adapter (e.g. '010C\r'). */
    write(data: string): void;
    /** Register a callback invoked each time the adapter sends data. */
    onData(cb: (raw: string) => void): void;
    /** Register a callback for transport errors. */
    onError(cb: (err: Error) => void): void;
    /** Register a callback for disconnection events. */
    onDisconnect(cb: () => void): void;
    /** Whether the transport is currently connected. */
    readonly isConnected: boolean;
}

type BluetoothDevice = any;
/**
 * BluetoothTransport
 *
 * Wraps react-native-bluetooth-classic to provide a clean ITransport
 * implementation for real OBD-II Bluetooth (ELM327) adapters.
 *
 * Connection strategy:
 *   1. Default (Secure) RFCOMM
 *   2. Insecure RFCOMM (fallback)
 *   3. Explicit RFCOMM connector type (last resort)
 *
 * After connecting, sends ATE0 (echo off) and ATSP0 (auto-protocol)
 * to initialise the ELM327 adapter.
 */
declare class BluetoothTransport implements ITransport {
    private _device;
    private _subscription;
    private _dataCallback;
    private _errorCallback;
    private _disconnectCallback;
    private _debug;
    private _connected;
    constructor(debug?: boolean);
    get isConnected(): boolean;
    onData(cb: (raw: string) => void): void;
    onError(cb: (err: Error) => void): void;
    onDisconnect(cb: () => void): void;
    connect(device: BluetoothDevice): Promise<void>;
    disconnect(): Promise<void>;
    write(data: string): void;
    private delay;
    private log;
}

/**
 * SocketTransport
 *
 * Wraps react-native-tcp-socket to provide a clean ITransport implementation
 * for the OBD-II TCP simulator (or any TCP-based OBD-II adapter on a network).
 *
 * Typical use case: connect to the bundled `obd-simulator` running on your
 * laptop during development, then swap to BluetoothTransport for production.
 */
declare class SocketTransport implements ITransport {
    private _socket;
    private _options;
    private _dataCallback;
    private _errorCallback;
    private _disconnectCallback;
    private _debug;
    private _connected;
    constructor(options: OBDSocketOptions, debug?: boolean);
    get isConnected(): boolean;
    onData(cb: (raw: string) => void): void;
    onError(cb: (err: Error) => void): void;
    onDisconnect(cb: () => void): void;
    connect(_device?: any): Promise<void>;
    disconnect(): Promise<void>;
    write(data: string): void;
    private log;
}

/**
 * Default/initial state for all OBD data fields.
 */
declare const DEFAULT_OBD_DATA: OBDData;
/**
 * Parse a raw OBD-II response string and return a partial OBDData update.
 *
 * @param msg       Raw string received from the adapter (may contain multiple lines)
 * @param filter    Optional set of PID keys to parse — skips anything not in the list
 * @returns         Partial OBDData with only the fields that were updated, or null if nothing parsed
 */
declare function parseOBDResponse(msg: string, filter?: Set<OBDPidKey>): Partial<OBDData> | null;

export { BluetoothTransport, DEFAULT_OBD_DATA, OBDContext, type OBDContextValue, type OBDData, type OBDPidKey, OBDProvider, type OBDSocketOptions, type OBDStatus, type OBDTransportMode, OBD_PID, PID_METADATA, type PidMetadata, SocketTransport, type UseOBDConnectOptions, type UseOBDConnectReturn, type UseOBDOptions, type UseOBDPidReturn, type UseOBDReturn, parseOBDResponse, useOBD, useOBDConnect, useOBDContext, useOBDPid };
