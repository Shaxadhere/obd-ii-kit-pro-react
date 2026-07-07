import React, { createContext, useContext, useMemo } from 'react';
import { useOBD } from '../hooks/useOBD';
import type { OBDContextValue, UseOBDOptions } from '../types';

/**
 * OBDContext — shared OBD state for the entire component tree.
 * Consume it directly or via useOBDContext() / useOBDPid().
 */
export const OBDContext = createContext<OBDContextValue | null>(null);

// ─── Provider ────────────────────────────────────────────────────────────────

export interface OBDProviderProps extends UseOBDOptions {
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
export function OBDProvider({ children, ...obdOptions }: OBDProviderProps) {
  const obd = useOBD(obdOptions);

  const value = useMemo<OBDContextValue>(
    () => ({
      ...obd,
      options: obdOptions,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [obd],
  );

  return <OBDContext.Provider value={value}>{children}</OBDContext.Provider>;
}

// ─── Consumer hook ────────────────────────────────────────────────────────────

/**
 * useOBDContext — access the full OBD state from the nearest OBDProvider.
 *
 * @example
 * const { data, status, connectDevice, disconnectDevice } = useOBDContext();
 */
export function useOBDContext(): OBDContextValue {
  const ctx = useContext(OBDContext);
  if (!ctx) {
    throw new Error(
      '[useOBDContext] Must be used inside an <OBDProvider>. ' +
        'Wrap your app or screen with <OBDProvider ...>',
    );
  }
  return ctx;
}
