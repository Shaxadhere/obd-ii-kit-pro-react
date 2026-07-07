import type { ITransport } from './ITransport';

type BluetoothDevice = any; // react-native-bluetooth-classic type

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
export class BluetoothTransport implements ITransport {
  private _device: BluetoothDevice | null = null;
  private _subscription: any = null;
  private _dataCallback: ((raw: string) => void) | null = null;
  private _errorCallback: ((err: Error) => void) | null = null;
  private _disconnectCallback: (() => void) | null = null;
  private _debug: boolean;
  private _connected = false;

  constructor(debug = false) {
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

  async connect(device: BluetoothDevice): Promise<void> {
    if (!device) {
      throw new Error(
        '[BluetoothTransport] connect() requires a BluetoothDevice argument.',
      );
    }

    this.log(`Connecting to ${device.name ?? device.address}...`);

    // Import lazily so the package doesn't hard-crash if BT is not installed
    let BluetoothClassic: any;
    try {
      BluetoothClassic = require('react-native-bluetooth-classic').default;
    } catch {
      throw new Error(
        '[BluetoothTransport] react-native-bluetooth-classic is not installed. ' +
          'Run: npm install react-native-bluetooth-classic',
      );
    }

    const isEnabled = await BluetoothClassic.isBluetoothEnabled();
    if (!isEnabled) {
      throw new Error('Bluetooth is disabled. Please enable it in Settings.');
    }

    // Clean up any existing connection first
    await this.disconnect();
    await this.delay(1000);

    let connected = false;
    let lastError: any = null;

    // Attempt 1: Default (Secure)
    try {
      this.log('Attempt 1: Default (Secure)...');
      connected = await device.connect({ delimiter: '\r' });
      if (connected) this.log('Connected via Default (Secure)');
    } catch (e) {
      this.log('Attempt 1 failed:', e);
      lastError = e;
    }

    // Attempt 2: Insecure
    if (!connected) {
      try {
        this.log('Attempt 2: Insecure...');
        await this.delay(1000);
        connected = await device.connect({
          secureSocket: false,
          delimiter: '\r',
        });
        if (connected) this.log('Connected via Insecure');
      } catch (e) {
        this.log('Attempt 2 failed:', e);
        lastError = e;
      }
    }

    // Attempt 3: Explicit RFCOMM
    if (!connected) {
      try {
        this.log('Attempt 3: RFCOMM...');
        await this.delay(1000);
        connected = await device.connect({
          connectorType: 'rfcomm',
          delimiter: '\r',
        });
        if (connected) this.log('Connected via RFCOMM');
      } catch (e) {
        this.log('Attempt 3 failed:', e);
        lastError = e;
      }
    }

    if (!connected) {
      throw lastError ?? new Error('All Bluetooth connection attempts failed');
    }

    this._device = device;
    this._connected = true;

    // Subscribe to data
    this._subscription = device.onDataReceived((event: any) => {
      const raw: string = event.data ?? '';
      this.log(`Raw data: "${raw}"`);
      this._dataCallback?.(raw);
    });

    // ELM327 init sequence
    this.log('Sending ELM327 init sequence (ATE0, ATSP0)...');
    try {
      await device.write('ATE0\r');
      await this.delay(500);
      await device.write('ATSP0\r');
      await this.delay(500);
    } catch (e) {
      this.log('Init sequence failed (non-critical):', e);
    }

    // Let adapter settle
    await this.delay(2000);
    this.log('Ready.');
  }

  async disconnect(): Promise<void> {
    if (this._subscription) {
      this._subscription.remove();
      this._subscription = null;
    }
    if (this._device) {
      try {
        await this._device.disconnect();
      } catch {
        // ignore disconnect errors
      }
      this._device = null;
    }
    if (this._connected) {
      this._connected = false;
      this._disconnectCallback?.();
    }
  }

  write(data: string): void {
    if (this._device && this._connected) {
      this._device.write(data + '\r').catch((e: any) => {
        this.log('Write error:', e);
        // Detect broken pipe / disconnect
        const msg = String(e);
        if (msg.includes('Broken pipe') || msg.includes('Not connected')) {
          this._connected = false;
          this._disconnectCallback?.();
        } else {
          this._errorCallback?.(e as Error);
        }
      });
    }
  }

  // ─── Internal helpers ──────────────────────────────────────────────────────

  private delay(ms: number): Promise<void> {
    return new Promise(r => setTimeout(r, ms));
  }

  private log(...args: any[]): void {
    if (this._debug) {
      console.log('[OBD Bluetooth]', ...args);
    }
  }
}
