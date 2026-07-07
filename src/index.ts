// ─── Hooks ────────────────────────────────────────────────────────────────────
export { useOBD } from './hooks/useOBD';
export { useOBDConnect } from './hooks/useOBDConnect';
export { useOBDPid } from './hooks/useOBDPid';

// ─── Provider ─────────────────────────────────────────────────────────────────
export {
  OBDProvider,
  OBDContext,
  useOBDContext,
} from './provider/OBDProvider';

// ─── Constants ────────────────────────────────────────────────────────────────
export { OBD_PID, PID_METADATA } from './constants/OBD_PID';

// ─── Transports (for advanced usage) ─────────────────────────────────────────
export { BluetoothTransport } from './transports/BluetoothTransport';
export { SocketTransport } from './transports/SocketTransport';

// ─── Parser (for advanced usage) ──────────────────────────────────────────────
export { parseOBDResponse, DEFAULT_OBD_DATA } from './parsers/parseOBDResponse';

// ─── Types ────────────────────────────────────────────────────────────────────
export type {
  OBDData,
  OBDPidKey,
  OBDStatus,
  OBDTransportMode,
  OBDSocketOptions,
  UseOBDOptions,
  UseOBDReturn,
  UseOBDConnectOptions,
  UseOBDConnectReturn,
  UseOBDPidReturn,
  PidMetadata,
  OBDContextValue,
} from './types';
