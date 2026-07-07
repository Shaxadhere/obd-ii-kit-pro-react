import { useRef, useCallback, useState } from 'react';
import { BluetoothTransport } from '../transports/BluetoothTransport';
import { SocketTransport } from '../transports/SocketTransport';
import type { ITransport } from '../transports/ITransport';
import type {
  OBDStatus,
  UseOBDConnectOptions,
  UseOBDConnectReturn,
} from '../types';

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
export function useOBDConnect(
  options: UseOBDConnectOptions = {},
): UseOBDConnectReturn {
  const {
    transport: transportMode = 'bluetooth',
    socket: socketOptions,
    debug = false,
    onConnect,
    onDisconnect,
    onData,
    onError,
  } = options;

  const [status, setStatus] = useState<OBDStatus>('idle');
  const [error, setError] = useState<Error | null>(null);

  const transportRef = useRef<ITransport | null>(null);

  // ─── Factory ──────────────────────────────────────────────────────────────

  const createTransport = useCallback((): ITransport => {
    if (transportMode === 'socket') {
      if (!socketOptions) {
        throw new Error(
          '[useOBDConnect] transport="socket" requires a `socket` option: { host, port }',
        );
      }
      return new SocketTransport(socketOptions, debug);
    }
    return new BluetoothTransport(debug);
  }, [transportMode, socketOptions, debug]);

  // ─── connectDevice ────────────────────────────────────────────────────────

  const connectDevice = useCallback(
    async (device?: any) => {
      try {
        setStatus('connecting');
        setError(null);

        if (transportRef.current?.isConnected) {
          await transportRef.current.disconnect();
        }

        const t = createTransport();

        t.onData(raw => onData?.(raw));
        t.onError(err => {
          setError(err);
          setStatus('error');
          onError?.(err);
        });
        t.onDisconnect(() => {
          setStatus('disconnected');
          onDisconnect?.();
        });

        transportRef.current = t;
        await t.connect(device);

        setStatus('connected');
        onConnect?.();
      } catch (err: any) {
        const e = err instanceof Error ? err : new Error(String(err));
        setError(e);
        setStatus('error');
        onError?.(e);
      }
    },
    [createTransport, onConnect, onDisconnect, onData, onError],
  );

  // ─── disconnectDevice ─────────────────────────────────────────────────────

  const disconnectDevice = useCallback(async () => {
    if (transportRef.current) {
      await transportRef.current.disconnect();
      transportRef.current = null;
    }
    setStatus('disconnected');
  }, []);

  return {
    connectDevice,
    disconnectDevice,
    status,
    isConnected: status === 'connected',
    error,
  };
}
