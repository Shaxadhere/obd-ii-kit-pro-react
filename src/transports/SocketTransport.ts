import type { OBDSocketOptions } from '../types';
import type { ITransport } from './ITransport';

/**
 * SocketTransport
 *
 * Wraps react-native-tcp-socket to provide a clean ITransport implementation
 * for the OBD-II TCP simulator (or any TCP-based OBD-II adapter on a network).
 *
 * Typical use case: connect to the bundled `obd-simulator` running on your
 * laptop during development, then swap to BluetoothTransport for production.
 */
export class SocketTransport implements ITransport {
  private _socket: any = null;
  private _options: OBDSocketOptions;
  private _dataCallback: ((raw: string) => void) | null = null;
  private _errorCallback: ((err: Error) => void) | null = null;
  private _disconnectCallback: (() => void) | null = null;
  private _debug: boolean;
  private _connected = false;

  constructor(options: OBDSocketOptions, debug = false) {
    this._options = options;
    this._debug = debug;
  }

  get isConnected(): boolean {
    return this._connected;
  }

  onData(cb: (raw: string) => void): void {
    this._dataCallback = cb;
  }

  onError(cb: (err: Error) => void): void {
    this._errorCallback = cb;
  }

  onDisconnect(cb: () => void): void {
    this._disconnectCallback = cb;
  }

  async connect(_device?: any): Promise<void> {
    // Lazy import so the package doesn't crash if tcp-socket isn't installed
    let TcpSocket: any;
    try {
      TcpSocket = require('react-native-tcp-socket');
    } catch {
      throw new Error(
        '[SocketTransport] react-native-tcp-socket is not installed. ' +
          'Run: npm install react-native-tcp-socket',
      );
    }

    const { host, port } = this._options;
    this.log(`Connecting to ${host}:${port}...`);

    return new Promise<void>((resolve, reject) => {
      const client = TcpSocket.createConnection({ host, port }, () => {
        this.log(`Connected to ${host}:${port}`);
        this._connected = true;
        resolve();
      });

      this._socket = client;

      client.on('data', (data: Buffer | string) => {
        const raw = data.toString();
        this.log(`Raw data: "${raw}"`);
        this._dataCallback?.(raw);
      });

      client.on('error', (err: Error) => {
        this.log('Error:', err.message);
        this._errorCallback?.(err);
        if (!this._connected) {
          // Connection never succeeded
          reject(err);
        }
      });

      client.on('close', () => {
        this.log('Disconnected');
        const wasConnected = this._connected;
        this._connected = false;
        this._socket = null;
        if (wasConnected) {
          this._disconnectCallback?.();
        }
      });
    });
  }

  async disconnect(): Promise<void> {
    if (this._socket) {
      this._socket.destroy();
      this._socket = null;
    }
    if (this._connected) {
      this._connected = false;
      this._disconnectCallback?.();
    }
  }

  write(data: string): void {
    if (this._socket && this._connected) {
      try {
        this._socket.write(data + '\r');
        this.log(`Wrote: "${data}"`);
      } catch (e) {
        this.log('Write error:', e);
        this._errorCallback?.(e as Error);
      }
    }
  }

  // ─── Internal helpers ──────────────────────────────────────────────────────

  private log(...args: any[]): void {
    if (this._debug) {
      console.log('[OBD Socket]', ...args);
    }
  }
}
