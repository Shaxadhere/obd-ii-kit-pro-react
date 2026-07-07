import { useRef, useEffect, useCallback, useState } from 'react';
import { PID_COMMANDS } from '../constants/pids';
import { DEFAULT_OBD_DATA, parseOBDResponse } from '../parsers/parseOBDResponse';
import { BluetoothTransport } from '../transports/BluetoothTransport';
import { SocketTransport } from '../transports/SocketTransport';
import type { ITransport } from '../transports/ITransport';
import type {
  OBDData,
  OBDPidKey,
  OBDStatus,
  UseOBDOptions,
  UseOBDReturn,
} from '../types';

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
export function useOBD(options: UseOBDOptions): UseOBDReturn {
  const {
    pids,
    transport: transportMode = 'bluetooth',
    socket: socketOptions,
    interval = 1000,
    autoConnect = false,
    debug = false,
    onData,
    onConnect,
    onDisconnect,
    onError,
  } = options;

  // ─── State ─────────────────────────────────────────────────────────────────
  const [data, setData] = useState<OBDData>({ ...DEFAULT_OBD_DATA });
  const [status, setStatus] = useState<OBDStatus>('idle');
  const [error, setError] = useState<Error | null>(null);

  // ─── Refs ──────────────────────────────────────────────────────────────────
  const transportRef = useRef<ITransport | null>(null);
  const pollTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dataRef = useRef<OBDData>({ ...DEFAULT_OBD_DATA });
  const pidFilterRef = useRef<Set<OBDPidKey>>(new Set(pids));
  const pidCommandsRef = useRef<string[]>([]);

  // Keep callbacks in refs so polling loops don't stale-close over them
  const onDataRef = useRef(onData);
  const onConnectRef = useRef(onConnect);
  const onDisconnectRef = useRef(onDisconnect);
  const onErrorRef = useRef(onError);

  useEffect(() => {
    onDataRef.current = onData;
    onConnectRef.current = onConnect;
    onDisconnectRef.current = onDisconnect;
    onErrorRef.current = onError;
  });

  // ─── Recompute PID list whenever `pids` changes ─────────────────────────
  useEffect(() => {
    pidFilterRef.current = new Set(pids);
    pidCommandsRef.current = pids.map(
      key => PID_COMMANDS[key as keyof typeof PID_COMMANDS] ?? key,
    );
  }, [pids.join(',')]); // eslint-disable-line react-hooks/exhaustive-deps

  // ─── Polling ───────────────────────────────────────────────────────────────

  const stopPolling = useCallback(() => {
    if (pollTimerRef.current) {
      clearTimeout(pollTimerRef.current);
      pollTimerRef.current = null;
    }
  }, []);

  const startPolling = useCallback(() => {
    stopPolling();

    const tick = () => {
      const t = transportRef.current;
      if (!t?.isConnected) return;

      const cmds = pidCommandsRef.current;
      if (debug) {
        console.log(`[useOBD] Polling ${cmds.length} PID(s)...`);
      }

      for (const cmd of cmds) {
        t.write(cmd);
      }

      pollTimerRef.current = setTimeout(tick, interval);
    };

    pollTimerRef.current = setTimeout(tick, 0);
  }, [interval, debug, stopPolling]);

  // ─── Transport factory ────────────────────────────────────────────────────

  const createTransport = useCallback((): ITransport => {
    if (transportMode === 'socket') {
      if (!socketOptions) {
        throw new Error(
          '[useOBD] transport="socket" requires a `socket` option: { host, port }',
        );
      }
      return new SocketTransport(socketOptions, debug);
    }
    return new BluetoothTransport(debug);
  }, [transportMode, socketOptions, debug]);

  // ─── Wire up a transport instance ────────────────────────────────────────

  const wireTransport = useCallback(
    (t: ITransport) => {
      t.onData(raw => {
        const updates = parseOBDResponse(raw, pidFilterRef.current);
        if (updates) {
          dataRef.current = { ...dataRef.current, ...updates };
          const snapshot = { ...dataRef.current };
          setData(snapshot);
          onDataRef.current?.(snapshot);
        }
      });

      t.onError(err => {
        if (debug) console.error('[useOBD] Error:', err.message);
        setError(err);
        setStatus('error');
        onErrorRef.current?.(err);
      });

      t.onDisconnect(() => {
        if (debug) console.log('[useOBD] Disconnected');
        stopPolling();
        setStatus('disconnected');
        onDisconnectRef.current?.();
      });
    },
    [debug, stopPolling],
  );

  // ─── connectDevice ────────────────────────────────────────────────────────

  const connectDevice = useCallback(
    async (device?: any) => {
      try {
        setStatus('connecting');
        setError(null);

        // Tear down any existing transport
        if (transportRef.current?.isConnected) {
          await transportRef.current.disconnect();
        }

        const t = createTransport();
        wireTransport(t);
        transportRef.current = t;

        await t.connect(device);

        setStatus('connected');
        onConnectRef.current?.();
        startPolling();
      } catch (err: any) {
        const e = err instanceof Error ? err : new Error(String(err));
        setError(e);
        setStatus('error');
        onErrorRef.current?.(e);
      }
    },
    [createTransport, wireTransport, startPolling],
  );

  // ─── disconnectDevice ─────────────────────────────────────────────────────

  const disconnectDevice = useCallback(async () => {
    stopPolling();
    if (transportRef.current) {
      await transportRef.current.disconnect();
      transportRef.current = null;
    }
    setStatus('disconnected');
  }, [stopPolling]);

  // ─── sendCommand ──────────────────────────────────────────────────────────

  const sendCommand = useCallback((cmd: string) => {
    if (debug) console.log(`[useOBD] Sending raw command: ${cmd}`);
    transportRef.current?.write(cmd);
  }, [debug]);

  // ─── autoConnect (socket only) ────────────────────────────────────────────

  useEffect(() => {
    if (autoConnect && transportMode === 'socket') {
      connectDevice();
    }
    return () => {
      stopPolling();
      transportRef.current?.disconnect();
    };
    // Only run on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ─── Restart polling when interval changes (while connected) ─────────────

  useEffect(() => {
    if (status === 'connected') {
      startPolling();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [interval]);

  // ─── Return ───────────────────────────────────────────────────────────────

  return {
    data,
    status,
    isConnected: status === 'connected',
    error,
    connectDevice,
    disconnectDevice,
    sendCommand,
  };
}
