import { useContext } from 'react';
import { PID_METADATA } from '../constants/OBD_PID';
import { OBDContext } from '../provider/OBDProvider';
import type { OBDPidKey, UseOBDPidReturn } from '../types';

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
export function useOBDPid(pid: OBDPidKey): UseOBDPidReturn {
  const context = useContext(OBDContext);

  if (!context) {
    throw new Error(
      '[useOBDPid] Must be used inside an <OBDProvider>. ' +
        'Wrap your app or screen with <OBDProvider ...>',
    );
  }

  const value = (context.data as any)[pid] ?? 0;
  const meta = PID_METADATA[pid] ?? { label: pid, unit: '' };

  return {
    value,
    unit: meta.unit,
    label: meta.label,
  };
}
