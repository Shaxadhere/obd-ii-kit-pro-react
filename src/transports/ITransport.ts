/**
 * ITransport — common interface that all OBD transport implementations must follow.
 *
 * This abstraction lets hooks stay transport-agnostic: swap between Bluetooth
 * and Socket by just providing a different transport instance.
 */
export interface ITransport {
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
