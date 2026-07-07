/**
 * Raw PID command hex strings mapped to their friendly names.
 * Used internally to construct the polling write commands.
 */
export const PID_COMMANDS = {
  rpm: '010C',
  speed: '010D',
  coolantTemp: '0105',
  intakeTemp: '010F',
  throttle: '0111',
  engineLoad: '0104',
  fuelLevel: '012F',
  timingAdvance: '010E',
  runtime: '011F',
  ambientTemp: '0146',
  intakePressure: '010B',
  maf: '0110',
  controlModuleVoltage: '0142',
  fuelRate: '015E',

  // Hybrid-specific / Lexus CT200h
  hybridBatterySOC: '0121',
  hybridBatteryCurrent: '0151',
  hybridBatteryVoltage: '0152',
  hybridBatteryTempA: '0153',
  hybridBatteryTempB: '0154',
  hybridInverterTemp: '0155',
  hybridMotorTemp: '0156',
  hybridSystemPower: '0157',

  // Optional / extended
  evapPressure: '0133',
  baroPressure: '0133',
  oxygenSensor1: '0114',
  oxygenSensor2: '0117',
  oxygenSensor3: '011A',
  oxygenSensor4: '011D',
  fuelPressure: '010A',
  oilTemp: '015C',
  distanceMILOn: '0131',
} as const;

/**
 * Maps the 2-char PID byte from OBD response back to a friendly data key.
 */
export const PID_RESPONSE_MAP: Record<string, keyof typeof PID_COMMANDS> = {
  '0C': 'rpm',
  '0D': 'speed',
  '05': 'coolantTemp',
  '0F': 'intakeTemp',
  '11': 'throttle',
  '04': 'engineLoad',
  '2F': 'fuelLevel',
  '0E': 'timingAdvance',
  '1F': 'runtime',
  '46': 'ambientTemp',
  '0B': 'intakePressure',
  '10': 'maf',
  '42': 'controlModuleVoltage',
  '5E': 'fuelRate',

  '21': 'hybridBatterySOC',
  '51': 'hybridBatteryCurrent',
  '52': 'hybridBatteryVoltage',
  '53': 'hybridBatteryTempA',
  '54': 'hybridBatteryTempB',
  '55': 'hybridInverterTemp',
  '56': 'hybridMotorTemp',
  '57': 'hybridSystemPower',

  '33': 'evapPressure',
  '14': 'oxygenSensor1',
  '17': 'oxygenSensor2',
  '1A': 'oxygenSensor3',
  '1D': 'oxygenSensor4',
  '0A': 'fuelPressure',
  '5C': 'oilTemp',
  '31': 'distanceMILOn',
};
