import { PID_RESPONSE_MAP } from '../constants/pids';
import type { OBDData, OBDPidKey } from '../types';

/**
 * Default/initial state for all OBD data fields.
 */
export const DEFAULT_OBD_DATA: OBDData = {
  rpm: 0,
  speed: 0,
  gear: '-',
  coolantTemp: 0,
  engineTemp: 0,
  throttle: 0,
  fuelLevel: 0,
  range: 0,
  engineLoad: 0,
  intakeTemp: 0,
  maf: 0,
  intakePressure: 0,
  timingAdvance: 0,
  runtime: 0,
  ambientTemp: 0,
  controlModuleVoltage: 0,
  fuelRate: 0,
  hybridBatterySOC: 0,
  hybridBatteryCurrent: 0,
  hybridBatteryVoltage: 0,
  hybridBatteryTempA: 0,
  hybridBatteryTempB: 0,
  hybridInverterTemp: 0,
  hybridMotorTemp: 0,
  hybridSystemPower: 0,
  evapPressure: 0,
  baroPressure: 0,
  oxygenSensor1: 0,
  oxygenSensor2: 0,
  oxygenSensor3: 0,
  oxygenSensor4: 0,
  fuelPressure: 0,
  oilTemp: 0,
  distanceMILOn: 0,
};

function hex(v: string): number {
  return parseInt(v, 16);
}

/**
 * Parse a raw OBD-II response string and return a partial OBDData update.
 *
 * @param msg       Raw string received from the adapter (may contain multiple lines)
 * @param filter    Optional set of PID keys to parse — skips anything not in the list
 * @returns         Partial OBDData with only the fields that were updated, or null if nothing parsed
 */
export function parseOBDResponse(
  msg: string,
  filter?: Set<OBDPidKey>,
): Partial<OBDData> | null {
  const lines = msg
    .split(/[\r\n]+/)
    .map(l => l.trim())
    .filter(Boolean);

  const updates: Partial<OBDData> = {};
  let updated = false;

  for (const line of lines) {
    // Standard OBD response: "41 <PID> <A> [<B>]"
    const parts = line.split(' ');
    if (parts.length < 3 || parts[0].toUpperCase() !== '41') continue;

    const pid = parts[1].toUpperCase();
    const key = PID_RESPONSE_MAP[pid];
    if (!key) continue;

    // If a PID filter was provided, skip anything outside it
    if (filter && !filter.has(key)) continue;

    updated = true;

    switch (key) {
      case 'rpm': {
        const a = hex(parts[2]);
        const b = parts[3] ? hex(parts[3]) : 0;
        updates.rpm = (a * 256 + b) / 4;
        break;
      }

      case 'speed': {
        const speed = hex(parts[2]);
        updates.speed = speed;
        // Estimate gear from speed
        if (speed < 20) updates.gear = 1;
        else if (speed < 40) updates.gear = 2;
        else if (speed < 60) updates.gear = 3;
        else if (speed < 100) updates.gear = 4;
        else updates.gear = 5;
        break;
      }

      case 'coolantTemp': {
        const temp = hex(parts[2]) - 40;
        updates.coolantTemp = temp;
        updates.engineTemp = temp;
        break;
      }

      case 'throttle':
        updates.throttle = Math.round((hex(parts[2]) * 100) / 255);
        break;

      case 'fuelLevel': {
        const fuelLevel = (hex(parts[2]) * 100) / 255;
        updates.fuelLevel = fuelLevel;
        updates.range = Math.round(fuelLevel * 5);
        break;
      }

      case 'engineLoad':
        updates.engineLoad = Math.round((hex(parts[2]) * 100) / 255);
        break;

      case 'intakeTemp':
        updates.intakeTemp = hex(parts[2]) - 40;
        break;

      case 'maf': {
        const a = hex(parts[2]);
        const b = parts[3] ? hex(parts[3]) : 0;
        updates.maf = (a * 256 + b) / 100;
        break;
      }

      case 'intakePressure':
        updates.intakePressure = hex(parts[2]);
        break;

      case 'timingAdvance':
        updates.timingAdvance = hex(parts[2]) - 64;
        break;

      case 'runtime': {
        const a = hex(parts[2]);
        const b = parts[3] ? hex(parts[3]) : 0;
        updates.runtime = a * 256 + b;
        break;
      }

      case 'ambientTemp':
        updates.ambientTemp = hex(parts[2]) - 40;
        break;

      case 'controlModuleVoltage': {
        const a = hex(parts[2]);
        const b = parts[3] ? hex(parts[3]) : 0;
        updates.controlModuleVoltage = parseFloat(
          ((a * 256 + b) / 1000).toFixed(2),
        );
        break;
      }

      case 'fuelRate': {
        const a = hex(parts[2]);
        const b = parts[3] ? hex(parts[3]) : 0;
        updates.fuelRate = parseFloat(((a * 256 + b) / 20).toFixed(2));
        break;
      }

      // ── Hybrid ──────────────────────────────────────────────────────────────
      case 'hybridBatterySOC':
        updates.hybridBatterySOC = Math.round((hex(parts[2]) * 100) / 255);
        break;

      case 'hybridBatteryCurrent':
        updates.hybridBatteryCurrent = hex(parts[2]);
        break;

      case 'hybridBatteryVoltage':
        updates.hybridBatteryVoltage = hex(parts[2]);
        break;

      case 'hybridBatteryTempA':
        updates.hybridBatteryTempA = hex(parts[2]) - 40;
        break;

      case 'hybridBatteryTempB':
        updates.hybridBatteryTempB = hex(parts[2]) - 40;
        break;

      case 'hybridInverterTemp':
        updates.hybridInverterTemp = hex(parts[2]) - 40;
        break;

      case 'hybridMotorTemp':
        updates.hybridMotorTemp = hex(parts[2]) - 40;
        break;

      case 'hybridSystemPower':
        updates.hybridSystemPower = hex(parts[2]);
        break;

      // ── Extended ────────────────────────────────────────────────────────────
      case 'evapPressure':
      case 'baroPressure':
        updates[key] = hex(parts[2]);
        break;

      case 'oxygenSensor1':
      case 'oxygenSensor2':
      case 'oxygenSensor3':
      case 'oxygenSensor4':
        updates[key] = parseFloat(((hex(parts[2]) * 5) / 1000).toFixed(3));
        break;

      case 'fuelPressure':
        updates.fuelPressure = hex(parts[2]) * 3;
        break;

      case 'oilTemp':
        updates.oilTemp = hex(parts[2]) - 40;
        break;

      case 'distanceMILOn': {
        const a = hex(parts[2]);
        const b = parts[3] ? hex(parts[3]) : 0;
        updates.distanceMILOn = a * 256 + b;
        break;
      }
    }
  }

  return updated ? updates : null;
}
