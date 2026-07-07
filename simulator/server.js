#!/usr/bin/env node
/**
 * OBD-II Kit Pro — Simulator CLI
 *
 * Usage:
 *   npx obd-simulator
 *   npx obd-simulator --port 35000
 *   node simulator/server.js --port 9000
 */

const net = require('net');
const path = require('path');

// ─── CLI Arg Parsing ─────────────────────────────────────────────────────────
const args = process.argv.slice(2);
const portArgIndex = args.indexOf('--port');
const PORT =
  portArgIndex !== -1 && args[portArgIndex + 1]
    ? parseInt(args[portArgIndex + 1], 10)
    : 35000;

// ─── CAR STATE ───────────────────────────────────────────────────────────────
let car = {
  rpm: 800,
  speed: 0,
  throttle: 0,
  gear: 1,
  coolant: 70,
  intakeTemp: 30,
  maf: 3,
  fuelLevel: 80,
  engineLoad: 20,
  timingAdvance: 10,
  runTime: 0,
  intakePressure: 40,
  ambientTemp: 30,
  controlModuleVoltage: 13.8,
  fuelRate: 1.5,
  // Hybrid-specific
  hybridBatterySOC: 60,
  hybridBatteryCurrent: 10,
  hybridBatteryVoltage: 200,
  hybridBatteryTempA: 35,
  hybridBatteryTempB: 36,
  hybridInverterTemp: 40,
  hybridMotorTemp: 60,
  hybridSystemPower: 15,
  // Optional / extended
  evapPressure: 101,
  oxygenSensorVoltage: 0.45,
  fuelPressure: 300,
  oilTemp: 90,
  distanceMILOn: 0,
};

// ─── DRIVING MODES ────────────────────────────────────────────────────────────
const MODES = ['idle', 'accelerating', 'cruising', 'braking'];
let mode = 'idle';

// ─── PHYSICS SIMULATION (every 1s) ───────────────────────────────────────────
setInterval(() => {
  car.runTime++;

  // Randomly change driving mode
  if (Math.random() < 0.05) {
    mode = MODES[Math.floor(Math.random() * MODES.length)];
  }

  switch (mode) {
    case 'accelerating':
      car.throttle = 40 + Math.random() * 50;
      car.speed += Math.random() * 6;
      break;
    case 'cruising':
      car.throttle = 20 + Math.random() * 10;
      car.speed += Math.random() * 1 - 0.5;
      break;
    case 'braking':
      car.throttle = 0;
      car.speed -= Math.random() * 6;
      break;
    case 'idle':
    default:
      car.throttle = 5;
      car.speed -= 1;
      break;
  }

  car.speed = Math.max(0, Math.min(160, car.speed));

  // Gear
  if (car.speed < 20) car.gear = 1;
  else if (car.speed < 40) car.gear = 2;
  else if (car.speed < 60) car.gear = 3;
  else if (car.speed < 100) car.gear = 4;
  else car.gear = 5;

  // RPM
  car.rpm = 800 + car.speed * 40 + car.throttle * 20 + Math.random() * 200;

  // Temps
  car.coolant = 80 + Math.random() * 10;
  car.intakeTemp = 30 + Math.random() * 5;
  car.oilTemp = 85 + Math.random() * 15;

  car.engineLoad = car.throttle * 0.8;
  car.maf = car.throttle * 0.2;

  // Hybrid fluctuation
  car.hybridBatterySOC = Math.max(
    10,
    Math.min(95, car.hybridBatterySOC + (Math.random() * 0.4 - 0.2)),
  );
  car.hybridSystemPower =
    15 + (car.mode === 'accelerating' ? Math.random() * 30 : 0);

  // Fuel drain
  car.fuelLevel = Math.max(0, car.fuelLevel - 0.0005);
}, 1000);

// ─── HEX HELPERS ─────────────────────────────────────────────────────────────
function hex(val, bytes = 1) {
  const h = Math.max(0, Math.floor(val))
    .toString(16)
    .padStart(bytes * 2, '0')
    .toUpperCase();
  if (bytes > 1) return h.match(/.{1,2}/g).join(' ');
  return h;
}

function rpmResponse() {
  const value = Math.floor(car.rpm * 4);
  const A = (value >> 8) & 0xff;
  const B = value & 0xff;
  return `41 0C ${hex(A)} ${hex(B)}\r`;
}

// ─── PID HANDLER ─────────────────────────────────────────────────────────────
function handlePID(cmd) {
  switch (cmd.trim().toUpperCase()) {
    // Core
    case '010C': return rpmResponse();
    case '010D': return `41 0D ${hex(car.speed)}\r`;
    case '0105': return `41 05 ${hex(car.coolant + 40)}\r`;
    case '010F': return `41 0F ${hex(car.intakeTemp + 40)}\r`;
    case '0111': return `41 11 ${hex(car.throttle * 2.55)}\r`;
    case '0104': return `41 04 ${hex(car.engineLoad * 2.55)}\r`;
    case '010B': return `41 0B ${hex(car.intakePressure)}\r`;
    case '0110': return `41 10 ${hex(car.maf * 100, 2)}\r`;
    case '012F': return `41 2F ${hex(car.fuelLevel * 2.55)}\r`;
    case '010E': return `41 0E ${hex(car.timingAdvance + 64)}\r`;
    case '011F': return `41 1F ${hex(car.runTime, 2)}\r`;
    case '0146': return `41 46 ${hex(car.ambientTemp + 40)}\r`;
    case '0142': return `41 42 ${hex(car.controlModuleVoltage * 1000, 2)}\r`;
    case '015E': return `41 5E ${hex(car.fuelRate * 20, 2)}\r`;

    // Hybrid
    case '0121': return `41 21 ${hex(car.hybridBatterySOC * 2.55)}\r`;
    case '0151': return `41 51 ${hex(car.hybridBatteryCurrent, 2)}\r`;
    case '0152': return `41 52 ${hex(car.hybridBatteryVoltage, 2)}\r`;
    case '0153': return `41 53 ${hex(car.hybridBatteryTempA + 40)}\r`;
    case '0154': return `41 54 ${hex(car.hybridBatteryTempB + 40)}\r`;
    case '0155': return `41 55 ${hex(car.hybridInverterTemp + 40)}\r`;
    case '0156': return `41 56 ${hex(car.hybridMotorTemp + 40)}\r`;
    case '0157': return `41 57 ${hex(car.hybridSystemPower, 2)}\r`;

    // Extended
    case '0133': return `41 33 ${hex(car.evapPressure)}\r`;
    case '0114': return `41 14 ${hex(car.oxygenSensorVoltage * 200)} 80\r`;
    case '0117': return `41 17 ${hex(car.oxygenSensorVoltage * 200)} 80\r`;
    case '011A': return `41 1A ${hex(car.oxygenSensorVoltage * 200)} 80\r`;
    case '011D': return `41 1D ${hex(car.oxygenSensorVoltage * 200)} 80\r`;
    case '010A': return `41 0A ${hex(car.fuelPressure / 3)}\r`;
    case '015C': return `41 5C ${hex(car.oilTemp + 40)}\r`;
    case '0131': return `41 31 ${hex(car.distanceMILOn, 2)}\r`;

    default:     return 'NO DATA\r';
  }
}

// ─── TCP SERVER ───────────────────────────────────────────────────────────────
const server = net.createServer(socket => {
  const addr = `${socket.remoteAddress}:${socket.remotePort}`;
  console.log(`📱 Client connected: ${addr}`);

  socket.on('data', data => {
    const cmds = data.toString().trim().toUpperCase().split(/[\r\n]+/);
    cmds.forEach(cmd => {
      if (!cmd) return;
      const response = handlePID(cmd);
      if (response !== 'NO DATA\r') {
        socket.write(response);
      } else {
        socket.write('NO DATA\r');
        console.log(`  ⚠️  Unknown PID: ${cmd}`);
      }
    });
  });

  socket.on('error', err => {
    console.error(`❌ Socket error (${addr}):`, err.message);
  });

  socket.on('close', () => {
    console.log(`👋 Client disconnected: ${addr}`);
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log('');
  console.log('🚗  OBD-II Kit Pro Simulator');
  console.log('─────────────────────────────');
  console.log(`✅  Listening on  0.0.0.0:${PORT}`);
  console.log('');
  console.log('Connect your app with:');
  console.log(`   transport: "socket"`);
  console.log(`   socket: { host: "<your-machine-ip>", port: ${PORT} }`);
  console.log('');
  console.log('Driving modes cycle randomly: idle → accelerating → cruising → braking');
  console.log('Press Ctrl+C to stop.');
  console.log('');
});

server.on('error', err => {
  if (err.code === 'EADDRINUSE') {
    console.error(`❌  Port ${PORT} is already in use. Try: --port 35001`);
  } else {
    console.error('❌  Server error:', err.message);
  }
  process.exit(1);
});
