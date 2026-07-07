'use strict';

var React = require('react');

function _interopDefault (e) { return e && e.__esModule ? e : { default: e }; }

var React__default = /*#__PURE__*/_interopDefault(React);

var __defProp = Object.defineProperty;
var __defProps = Object.defineProperties;
var __getOwnPropDescs = Object.getOwnPropertyDescriptors;
var __getOwnPropSymbols = Object.getOwnPropertySymbols;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __propIsEnum = Object.prototype.propertyIsEnumerable;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __spreadValues = (a, b) => {
  for (var prop in b || (b = {}))
    if (__hasOwnProp.call(b, prop))
      __defNormalProp(a, prop, b[prop]);
  if (__getOwnPropSymbols)
    for (var prop of __getOwnPropSymbols(b)) {
      if (__propIsEnum.call(b, prop))
        __defNormalProp(a, prop, b[prop]);
    }
  return a;
};
var __spreadProps = (a, b) => __defProps(a, __getOwnPropDescs(b));
var __require = /* @__PURE__ */ ((x) => typeof require !== "undefined" ? require : typeof Proxy !== "undefined" ? new Proxy(x, {
  get: (a, b) => (typeof require !== "undefined" ? require : a)[b]
}) : x)(function(x) {
  if (typeof require !== "undefined") return require.apply(this, arguments);
  throw Error('Dynamic require of "' + x + '" is not supported');
});
var __objRest = (source, exclude) => {
  var target = {};
  for (var prop in source)
    if (__hasOwnProp.call(source, prop) && exclude.indexOf(prop) < 0)
      target[prop] = source[prop];
  if (source != null && __getOwnPropSymbols)
    for (var prop of __getOwnPropSymbols(source)) {
      if (exclude.indexOf(prop) < 0 && __propIsEnum.call(source, prop))
        target[prop] = source[prop];
    }
  return target;
};

// src/constants/pids.ts
var PID_COMMANDS = {
  rpm: "010C",
  speed: "010D",
  coolantTemp: "0105",
  intakeTemp: "010F",
  throttle: "0111",
  engineLoad: "0104",
  fuelLevel: "012F",
  timingAdvance: "010E",
  runtime: "011F",
  ambientTemp: "0146",
  intakePressure: "010B",
  maf: "0110",
  controlModuleVoltage: "0142",
  fuelRate: "015E",
  // Hybrid-specific / Lexus CT200h
  hybridBatterySOC: "0121",
  hybridBatteryCurrent: "0151",
  hybridBatteryVoltage: "0152",
  hybridBatteryTempA: "0153",
  hybridBatteryTempB: "0154",
  hybridInverterTemp: "0155",
  hybridMotorTemp: "0156",
  hybridSystemPower: "0157",
  // Optional / extended
  evapPressure: "0133",
  baroPressure: "0133",
  oxygenSensor1: "0114",
  oxygenSensor2: "0117",
  oxygenSensor3: "011A",
  oxygenSensor4: "011D",
  fuelPressure: "010A",
  oilTemp: "015C",
  distanceMILOn: "0131"
};
var PID_RESPONSE_MAP = {
  "0C": "rpm",
  "0D": "speed",
  "05": "coolantTemp",
  "0F": "intakeTemp",
  "11": "throttle",
  "04": "engineLoad",
  "2F": "fuelLevel",
  "0E": "timingAdvance",
  "1F": "runtime",
  "46": "ambientTemp",
  "0B": "intakePressure",
  "10": "maf",
  "42": "controlModuleVoltage",
  "5E": "fuelRate",
  "21": "hybridBatterySOC",
  "51": "hybridBatteryCurrent",
  "52": "hybridBatteryVoltage",
  "53": "hybridBatteryTempA",
  "54": "hybridBatteryTempB",
  "55": "hybridInverterTemp",
  "56": "hybridMotorTemp",
  "57": "hybridSystemPower",
  "33": "evapPressure",
  "14": "oxygenSensor1",
  "17": "oxygenSensor2",
  "1A": "oxygenSensor3",
  "1D": "oxygenSensor4",
  "0A": "fuelPressure",
  "5C": "oilTemp",
  "31": "distanceMILOn"
};

// src/parsers/parseOBDResponse.ts
var DEFAULT_OBD_DATA = {
  rpm: 0,
  speed: 0,
  gear: "-",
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
  distanceMILOn: 0
};
function hex(v) {
  return parseInt(v, 16);
}
function parseOBDResponse(msg, filter) {
  const lines = msg.split(/[\r\n]+/).map((l) => l.trim()).filter(Boolean);
  const updates = {};
  let updated = false;
  for (const line of lines) {
    const parts = line.split(" ");
    if (parts.length < 3 || parts[0].toUpperCase() !== "41") continue;
    const pid = parts[1].toUpperCase();
    const key = PID_RESPONSE_MAP[pid];
    if (!key) continue;
    if (filter && !filter.has(key)) continue;
    updated = true;
    switch (key) {
      case "rpm": {
        const a = hex(parts[2]);
        const b = parts[3] ? hex(parts[3]) : 0;
        updates.rpm = (a * 256 + b) / 4;
        break;
      }
      case "speed": {
        const speed = hex(parts[2]);
        updates.speed = speed;
        if (speed < 20) updates.gear = 1;
        else if (speed < 40) updates.gear = 2;
        else if (speed < 60) updates.gear = 3;
        else if (speed < 100) updates.gear = 4;
        else updates.gear = 5;
        break;
      }
      case "coolantTemp": {
        const temp = hex(parts[2]) - 40;
        updates.coolantTemp = temp;
        updates.engineTemp = temp;
        break;
      }
      case "throttle":
        updates.throttle = Math.round(hex(parts[2]) * 100 / 255);
        break;
      case "fuelLevel": {
        const fuelLevel = hex(parts[2]) * 100 / 255;
        updates.fuelLevel = fuelLevel;
        updates.range = Math.round(fuelLevel * 5);
        break;
      }
      case "engineLoad":
        updates.engineLoad = Math.round(hex(parts[2]) * 100 / 255);
        break;
      case "intakeTemp":
        updates.intakeTemp = hex(parts[2]) - 40;
        break;
      case "maf": {
        const a = hex(parts[2]);
        const b = parts[3] ? hex(parts[3]) : 0;
        updates.maf = (a * 256 + b) / 100;
        break;
      }
      case "intakePressure":
        updates.intakePressure = hex(parts[2]);
        break;
      case "timingAdvance":
        updates.timingAdvance = hex(parts[2]) - 64;
        break;
      case "runtime": {
        const a = hex(parts[2]);
        const b = parts[3] ? hex(parts[3]) : 0;
        updates.runtime = a * 256 + b;
        break;
      }
      case "ambientTemp":
        updates.ambientTemp = hex(parts[2]) - 40;
        break;
      case "controlModuleVoltage": {
        const a = hex(parts[2]);
        const b = parts[3] ? hex(parts[3]) : 0;
        updates.controlModuleVoltage = parseFloat(
          ((a * 256 + b) / 1e3).toFixed(2)
        );
        break;
      }
      case "fuelRate": {
        const a = hex(parts[2]);
        const b = parts[3] ? hex(parts[3]) : 0;
        updates.fuelRate = parseFloat(((a * 256 + b) / 20).toFixed(2));
        break;
      }
      // ── Hybrid ──────────────────────────────────────────────────────────────
      case "hybridBatterySOC":
        updates.hybridBatterySOC = Math.round(hex(parts[2]) * 100 / 255);
        break;
      case "hybridBatteryCurrent":
        updates.hybridBatteryCurrent = hex(parts[2]);
        break;
      case "hybridBatteryVoltage":
        updates.hybridBatteryVoltage = hex(parts[2]);
        break;
      case "hybridBatteryTempA":
        updates.hybridBatteryTempA = hex(parts[2]) - 40;
        break;
      case "hybridBatteryTempB":
        updates.hybridBatteryTempB = hex(parts[2]) - 40;
        break;
      case "hybridInverterTemp":
        updates.hybridInverterTemp = hex(parts[2]) - 40;
        break;
      case "hybridMotorTemp":
        updates.hybridMotorTemp = hex(parts[2]) - 40;
        break;
      case "hybridSystemPower":
        updates.hybridSystemPower = hex(parts[2]);
        break;
      // ── Extended ────────────────────────────────────────────────────────────
      case "evapPressure":
      case "baroPressure":
        updates[key] = hex(parts[2]);
        break;
      case "oxygenSensor1":
      case "oxygenSensor2":
      case "oxygenSensor3":
      case "oxygenSensor4":
        updates[key] = parseFloat((hex(parts[2]) * 5 / 1e3).toFixed(3));
        break;
      case "fuelPressure":
        updates.fuelPressure = hex(parts[2]) * 3;
        break;
      case "oilTemp":
        updates.oilTemp = hex(parts[2]) - 40;
        break;
      case "distanceMILOn": {
        const a = hex(parts[2]);
        const b = parts[3] ? hex(parts[3]) : 0;
        updates.distanceMILOn = a * 256 + b;
        break;
      }
    }
  }
  return updated ? updates : null;
}

// src/transports/BluetoothTransport.ts
var BluetoothTransport = class {
  constructor(debug = false) {
    this._device = null;
    this._subscription = null;
    this._dataCallback = null;
    this._errorCallback = null;
    this._disconnectCallback = null;
    this._connected = false;
    this._debug = debug;
  }
  get isConnected() {
    return this._connected;
  }
  onData(cb) {
    this._dataCallback = cb;
  }
  onError(cb) {
    this._errorCallback = cb;
  }
  onDisconnect(cb) {
    this._disconnectCallback = cb;
  }
  async connect(device) {
    var _a;
    if (!device) {
      throw new Error(
        "[BluetoothTransport] connect() requires a BluetoothDevice argument."
      );
    }
    this.log(`Connecting to ${(_a = device.name) != null ? _a : device.address}...`);
    let BluetoothClassic;
    try {
      BluetoothClassic = __require("react-native-bluetooth-classic").default;
    } catch (e) {
      throw new Error(
        "[BluetoothTransport] react-native-bluetooth-classic is not installed. Run: npm install react-native-bluetooth-classic"
      );
    }
    const isEnabled = await BluetoothClassic.isBluetoothEnabled();
    if (!isEnabled) {
      throw new Error("Bluetooth is disabled. Please enable it in Settings.");
    }
    await this.disconnect();
    await this.delay(1e3);
    let connected = false;
    let lastError = null;
    try {
      this.log("Attempt 1: Default (Secure)...");
      connected = await device.connect({ delimiter: "\r" });
      if (connected) this.log("Connected via Default (Secure)");
    } catch (e) {
      this.log("Attempt 1 failed:", e);
      lastError = e;
    }
    if (!connected) {
      try {
        this.log("Attempt 2: Insecure...");
        await this.delay(1e3);
        connected = await device.connect({
          secureSocket: false,
          delimiter: "\r"
        });
        if (connected) this.log("Connected via Insecure");
      } catch (e) {
        this.log("Attempt 2 failed:", e);
        lastError = e;
      }
    }
    if (!connected) {
      try {
        this.log("Attempt 3: RFCOMM...");
        await this.delay(1e3);
        connected = await device.connect({
          connectorType: "rfcomm",
          delimiter: "\r"
        });
        if (connected) this.log("Connected via RFCOMM");
      } catch (e) {
        this.log("Attempt 3 failed:", e);
        lastError = e;
      }
    }
    if (!connected) {
      throw lastError != null ? lastError : new Error("All Bluetooth connection attempts failed");
    }
    this._device = device;
    this._connected = true;
    this._subscription = device.onDataReceived((event) => {
      var _a2, _b;
      const raw = (_a2 = event.data) != null ? _a2 : "";
      this.log(`Raw data: "${raw}"`);
      (_b = this._dataCallback) == null ? void 0 : _b.call(this, raw);
    });
    this.log("Sending ELM327 init sequence (ATE0, ATSP0)...");
    try {
      await device.write("ATE0\r");
      await this.delay(500);
      await device.write("ATSP0\r");
      await this.delay(500);
    } catch (e) {
      this.log("Init sequence failed (non-critical):", e);
    }
    await this.delay(2e3);
    this.log("Ready.");
  }
  async disconnect() {
    var _a;
    if (this._subscription) {
      this._subscription.remove();
      this._subscription = null;
    }
    if (this._device) {
      try {
        await this._device.disconnect();
      } catch (e) {
      }
      this._device = null;
    }
    if (this._connected) {
      this._connected = false;
      (_a = this._disconnectCallback) == null ? void 0 : _a.call(this);
    }
  }
  write(data) {
    if (this._device && this._connected) {
      this._device.write(data + "\r").catch((e) => {
        var _a, _b;
        this.log("Write error:", e);
        const msg = String(e);
        if (msg.includes("Broken pipe") || msg.includes("Not connected")) {
          this._connected = false;
          (_a = this._disconnectCallback) == null ? void 0 : _a.call(this);
        } else {
          (_b = this._errorCallback) == null ? void 0 : _b.call(this, e);
        }
      });
    }
  }
  // ─── Internal helpers ──────────────────────────────────────────────────────
  delay(ms) {
    return new Promise((r) => setTimeout(r, ms));
  }
  log(...args) {
    if (this._debug) {
      console.log("[OBD Bluetooth]", ...args);
    }
  }
};

// src/transports/SocketTransport.ts
var SocketTransport = class {
  constructor(options, debug = false) {
    this._socket = null;
    this._dataCallback = null;
    this._errorCallback = null;
    this._disconnectCallback = null;
    this._connected = false;
    this._options = options;
    this._debug = debug;
  }
  get isConnected() {
    return this._connected;
  }
  onData(cb) {
    this._dataCallback = cb;
  }
  onError(cb) {
    this._errorCallback = cb;
  }
  onDisconnect(cb) {
    this._disconnectCallback = cb;
  }
  async connect(_device) {
    let TcpSocket;
    try {
      TcpSocket = __require("react-native-tcp-socket");
    } catch (e) {
      throw new Error(
        "[SocketTransport] react-native-tcp-socket is not installed. Run: npm install react-native-tcp-socket"
      );
    }
    const { host, port } = this._options;
    this.log(`Connecting to ${host}:${port}...`);
    return new Promise((resolve, reject) => {
      const client = TcpSocket.createConnection({ host, port }, () => {
        this.log(`Connected to ${host}:${port}`);
        this._connected = true;
        resolve();
      });
      this._socket = client;
      client.on("data", (data) => {
        var _a;
        const raw = data.toString();
        this.log(`Raw data: "${raw}"`);
        (_a = this._dataCallback) == null ? void 0 : _a.call(this, raw);
      });
      client.on("error", (err) => {
        var _a;
        this.log("Error:", err.message);
        (_a = this._errorCallback) == null ? void 0 : _a.call(this, err);
        if (!this._connected) {
          reject(err);
        }
      });
      client.on("close", () => {
        var _a;
        this.log("Disconnected");
        const wasConnected = this._connected;
        this._connected = false;
        this._socket = null;
        if (wasConnected) {
          (_a = this._disconnectCallback) == null ? void 0 : _a.call(this);
        }
      });
    });
  }
  async disconnect() {
    var _a;
    if (this._socket) {
      this._socket.destroy();
      this._socket = null;
    }
    if (this._connected) {
      this._connected = false;
      (_a = this._disconnectCallback) == null ? void 0 : _a.call(this);
    }
  }
  write(data) {
    var _a;
    if (this._socket && this._connected) {
      try {
        this._socket.write(data + "\r");
        this.log(`Wrote: "${data}"`);
      } catch (e) {
        this.log("Write error:", e);
        (_a = this._errorCallback) == null ? void 0 : _a.call(this, e);
      }
    }
  }
  // ─── Internal helpers ──────────────────────────────────────────────────────
  log(...args) {
    if (this._debug) {
      console.log("[OBD Socket]", ...args);
    }
  }
};

// src/hooks/useOBD.ts
function useOBD(options) {
  const {
    pids,
    transport: transportMode = "bluetooth",
    socket: socketOptions,
    interval = 1e3,
    autoConnect = false,
    debug = false,
    onData,
    onConnect,
    onDisconnect,
    onError
  } = options;
  const [data, setData] = React.useState(__spreadValues({}, DEFAULT_OBD_DATA));
  const [status, setStatus] = React.useState("idle");
  const [error, setError] = React.useState(null);
  const transportRef = React.useRef(null);
  const pollTimerRef = React.useRef(null);
  const dataRef = React.useRef(__spreadValues({}, DEFAULT_OBD_DATA));
  const pidFilterRef = React.useRef(new Set(pids));
  const pidCommandsRef = React.useRef([]);
  const onDataRef = React.useRef(onData);
  const onConnectRef = React.useRef(onConnect);
  const onDisconnectRef = React.useRef(onDisconnect);
  const onErrorRef = React.useRef(onError);
  React.useEffect(() => {
    onDataRef.current = onData;
    onConnectRef.current = onConnect;
    onDisconnectRef.current = onDisconnect;
    onErrorRef.current = onError;
  });
  React.useEffect(() => {
    pidFilterRef.current = new Set(pids);
    pidCommandsRef.current = pids.map(
      (key) => {
        var _a;
        return (_a = PID_COMMANDS[key]) != null ? _a : key;
      }
    );
  }, [pids.join(",")]);
  const stopPolling = React.useCallback(() => {
    if (pollTimerRef.current) {
      clearTimeout(pollTimerRef.current);
      pollTimerRef.current = null;
    }
  }, []);
  const startPolling = React.useCallback(() => {
    stopPolling();
    const tick = () => {
      const t = transportRef.current;
      if (!(t == null ? void 0 : t.isConnected)) return;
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
  const createTransport = React.useCallback(() => {
    if (transportMode === "socket") {
      if (!socketOptions) {
        throw new Error(
          '[useOBD] transport="socket" requires a `socket` option: { host, port }'
        );
      }
      return new SocketTransport(socketOptions, debug);
    }
    return new BluetoothTransport(debug);
  }, [transportMode, socketOptions, debug]);
  const wireTransport = React.useCallback(
    (t) => {
      t.onData((raw) => {
        var _a;
        const updates = parseOBDResponse(raw, pidFilterRef.current);
        if (updates) {
          dataRef.current = __spreadValues(__spreadValues({}, dataRef.current), updates);
          const snapshot = __spreadValues({}, dataRef.current);
          setData(snapshot);
          (_a = onDataRef.current) == null ? void 0 : _a.call(onDataRef, snapshot);
        }
      });
      t.onError((err) => {
        var _a;
        if (debug) console.error("[useOBD] Error:", err.message);
        setError(err);
        setStatus("error");
        (_a = onErrorRef.current) == null ? void 0 : _a.call(onErrorRef, err);
      });
      t.onDisconnect(() => {
        var _a;
        if (debug) console.log("[useOBD] Disconnected");
        stopPolling();
        setStatus("disconnected");
        (_a = onDisconnectRef.current) == null ? void 0 : _a.call(onDisconnectRef);
      });
    },
    [debug, stopPolling]
  );
  const connectDevice = React.useCallback(
    async (device) => {
      var _a, _b, _c;
      try {
        setStatus("connecting");
        setError(null);
        if ((_a = transportRef.current) == null ? void 0 : _a.isConnected) {
          await transportRef.current.disconnect();
        }
        const t = createTransport();
        wireTransport(t);
        transportRef.current = t;
        await t.connect(device);
        setStatus("connected");
        (_b = onConnectRef.current) == null ? void 0 : _b.call(onConnectRef);
        startPolling();
      } catch (err) {
        const e = err instanceof Error ? err : new Error(String(err));
        setError(e);
        setStatus("error");
        (_c = onErrorRef.current) == null ? void 0 : _c.call(onErrorRef, e);
      }
    },
    [createTransport, wireTransport, startPolling]
  );
  const disconnectDevice = React.useCallback(async () => {
    stopPolling();
    if (transportRef.current) {
      await transportRef.current.disconnect();
      transportRef.current = null;
    }
    setStatus("disconnected");
  }, [stopPolling]);
  const sendCommand = React.useCallback((cmd) => {
    var _a;
    if (debug) console.log(`[useOBD] Sending raw command: ${cmd}`);
    (_a = transportRef.current) == null ? void 0 : _a.write(cmd);
  }, [debug]);
  React.useEffect(() => {
    if (autoConnect && transportMode === "socket") {
      connectDevice();
    }
    return () => {
      var _a;
      stopPolling();
      (_a = transportRef.current) == null ? void 0 : _a.disconnect();
    };
  }, []);
  React.useEffect(() => {
    if (status === "connected") {
      startPolling();
    }
  }, [interval]);
  return {
    data,
    status,
    isConnected: status === "connected",
    error,
    connectDevice,
    disconnectDevice,
    sendCommand
  };
}
function useOBDConnect(options = {}) {
  const {
    transport: transportMode = "bluetooth",
    socket: socketOptions,
    debug = false,
    onConnect,
    onDisconnect,
    onData,
    onError
  } = options;
  const [status, setStatus] = React.useState("idle");
  const [error, setError] = React.useState(null);
  const transportRef = React.useRef(null);
  const createTransport = React.useCallback(() => {
    if (transportMode === "socket") {
      if (!socketOptions) {
        throw new Error(
          '[useOBDConnect] transport="socket" requires a `socket` option: { host, port }'
        );
      }
      return new SocketTransport(socketOptions, debug);
    }
    return new BluetoothTransport(debug);
  }, [transportMode, socketOptions, debug]);
  const connectDevice = React.useCallback(
    async (device) => {
      var _a;
      try {
        setStatus("connecting");
        setError(null);
        if ((_a = transportRef.current) == null ? void 0 : _a.isConnected) {
          await transportRef.current.disconnect();
        }
        const t = createTransport();
        t.onData((raw) => onData == null ? void 0 : onData(raw));
        t.onError((err) => {
          setError(err);
          setStatus("error");
          onError == null ? void 0 : onError(err);
        });
        t.onDisconnect(() => {
          setStatus("disconnected");
          onDisconnect == null ? void 0 : onDisconnect();
        });
        transportRef.current = t;
        await t.connect(device);
        setStatus("connected");
        onConnect == null ? void 0 : onConnect();
      } catch (err) {
        const e = err instanceof Error ? err : new Error(String(err));
        setError(e);
        setStatus("error");
        onError == null ? void 0 : onError(e);
      }
    },
    [createTransport, onConnect, onDisconnect, onData, onError]
  );
  const disconnectDevice = React.useCallback(async () => {
    if (transportRef.current) {
      await transportRef.current.disconnect();
      transportRef.current = null;
    }
    setStatus("disconnected");
  }, []);
  return {
    connectDevice,
    disconnectDevice,
    status,
    isConnected: status === "connected",
    error
  };
}

// src/constants/OBD_PID.ts
var OBD_PID = {
  /** Engine revolutions per minute (RPM) */
  RPM: "rpm",
  /** Vehicle speed in km/h */
  SPEED: "speed",
  /** Engine coolant temperature in °C */
  COOLANT_TEMP: "coolantTemp",
  /** Intake air temperature in °C */
  INTAKE_TEMP: "intakeTemp",
  /** Throttle position percentage (0–100) */
  THROTTLE: "throttle",
  /** Calculated engine load percentage (0–100) */
  ENGINE_LOAD: "engineLoad",
  /** Fuel tank level percentage (0–100) */
  FUEL_LEVEL: "fuelLevel",
  /** Ignition timing advance in degrees before TDC */
  TIMING_ADVANCE: "timingAdvance",
  /** Engine run time in seconds since start */
  RUNTIME: "runtime",
  /** Ambient air temperature in °C */
  AMBIENT_TEMP: "ambientTemp",
  /** Intake manifold absolute pressure in kPa */
  INTAKE_PRESSURE: "intakePressure",
  /** Mass air flow rate in g/s */
  MAF: "maf",
  /** Control module (ECU) voltage in V */
  CONTROL_MODULE_VOLTAGE: "controlModuleVoltage",
  /** Fuel consumption rate in L/h */
  FUEL_RATE: "fuelRate",
  // ── Hybrid / EV ─────────────────────────────────────────────────────────────
  /** HV battery state of charge percentage */
  HYBRID_BATTERY_SOC: "hybridBatterySOC",
  /** HV battery current in A */
  HYBRID_BATTERY_CURRENT: "hybridBatteryCurrent",
  /** HV battery voltage in V */
  HYBRID_BATTERY_VOLTAGE: "hybridBatteryVoltage",
  /** HV battery temperature sensor A in °C */
  HYBRID_BATTERY_TEMP_A: "hybridBatteryTempA",
  /** HV battery temperature sensor B in °C */
  HYBRID_BATTERY_TEMP_B: "hybridBatteryTempB",
  /** Inverter temperature in °C */
  HYBRID_INVERTER_TEMP: "hybridInverterTemp",
  /** Hybrid motor temperature in °C */
  HYBRID_MOTOR_TEMP: "hybridMotorTemp",
  /** Hybrid system power output in kW */
  HYBRID_SYSTEM_POWER: "hybridSystemPower",
  // ── Extended / Optional ──────────────────────────────────────────────────────
  /** EVAP system vapour pressure */
  EVAP_PRESSURE: "evapPressure",
  /** Barometric pressure (shares PID with evapPressure on most adapters) */
  BARO_PRESSURE: "baroPressure",
  /** O2 sensor – bank 1, sensor 1 voltage in V */
  OXYGEN_SENSOR_1: "oxygenSensor1",
  /** O2 sensor – bank 1, sensor 2 voltage in V */
  OXYGEN_SENSOR_2: "oxygenSensor2",
  /** O2 sensor – bank 2, sensor 1 voltage in V */
  OXYGEN_SENSOR_3: "oxygenSensor3",
  /** O2 sensor – bank 2, sensor 2 voltage in V */
  OXYGEN_SENSOR_4: "oxygenSensor4",
  /** Fuel rail pressure in kPa */
  FUEL_PRESSURE: "fuelPressure",
  /** Engine oil temperature in °C */
  OIL_TEMP: "oilTemp",
  /** Distance traveled since MIL was turned on in km */
  DISTANCE_MIL_ON: "distanceMILOn"
};
var PID_METADATA = {
  rpm: { label: "Engine RPM", unit: "rpm" },
  speed: { label: "Vehicle Speed", unit: "km/h" },
  coolantTemp: { label: "Coolant Temperature", unit: "\xB0C" },
  intakeTemp: { label: "Intake Air Temperature", unit: "\xB0C" },
  throttle: { label: "Throttle Position", unit: "%" },
  engineLoad: { label: "Engine Load", unit: "%" },
  fuelLevel: { label: "Fuel Level", unit: "%" },
  timingAdvance: { label: "Timing Advance", unit: "\xB0 BTDC" },
  runtime: { label: "Engine Runtime", unit: "s" },
  ambientTemp: { label: "Ambient Temperature", unit: "\xB0C" },
  intakePressure: { label: "Intake Pressure", unit: "kPa" },
  maf: { label: "Mass Air Flow", unit: "g/s" },
  controlModuleVoltage: { label: "ECU Voltage", unit: "V" },
  fuelRate: { label: "Fuel Rate", unit: "L/h" },
  hybridBatterySOC: { label: "HV Battery SOC", unit: "%" },
  hybridBatteryCurrent: { label: "HV Battery Current", unit: "A" },
  hybridBatteryVoltage: { label: "HV Battery Voltage", unit: "V" },
  hybridBatteryTempA: { label: "HV Battery Temp A", unit: "\xB0C" },
  hybridBatteryTempB: { label: "HV Battery Temp B", unit: "\xB0C" },
  hybridInverterTemp: { label: "Inverter Temperature", unit: "\xB0C" },
  hybridMotorTemp: { label: "Motor Temperature", unit: "\xB0C" },
  hybridSystemPower: { label: "Hybrid System Power", unit: "kW" },
  evapPressure: { label: "EVAP Pressure", unit: "Pa" },
  baroPressure: { label: "Barometric Pressure", unit: "kPa" },
  oxygenSensor1: { label: "O2 Sensor 1", unit: "V" },
  oxygenSensor2: { label: "O2 Sensor 2", unit: "V" },
  oxygenSensor3: { label: "O2 Sensor 3", unit: "V" },
  oxygenSensor4: { label: "O2 Sensor 4", unit: "V" },
  fuelPressure: { label: "Fuel Pressure", unit: "kPa" },
  oilTemp: { label: "Oil Temperature", unit: "\xB0C" },
  distanceMILOn: { label: "Distance with MIL On", unit: "km" }
};
var OBDContext = React.createContext(null);
function OBDProvider(_a) {
  var _b = _a, { children } = _b, obdOptions = __objRest(_b, ["children"]);
  const obd = useOBD(obdOptions);
  const value = React.useMemo(
    () => __spreadProps(__spreadValues({}, obd), {
      options: obdOptions
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [obd]
  );
  return /* @__PURE__ */ React__default.default.createElement(OBDContext.Provider, { value }, children);
}
function useOBDContext() {
  const ctx = React.useContext(OBDContext);
  if (!ctx) {
    throw new Error(
      "[useOBDContext] Must be used inside an <OBDProvider>. Wrap your app or screen with <OBDProvider ...>"
    );
  }
  return ctx;
}

// src/hooks/useOBDPid.ts
function useOBDPid(pid) {
  var _a, _b;
  const context = React.useContext(OBDContext);
  if (!context) {
    throw new Error(
      "[useOBDPid] Must be used inside an <OBDProvider>. Wrap your app or screen with <OBDProvider ...>"
    );
  }
  const value = (_a = context.data[pid]) != null ? _a : 0;
  const meta = (_b = PID_METADATA[pid]) != null ? _b : { label: pid, unit: "" };
  return {
    value,
    unit: meta.unit,
    label: meta.label
  };
}

exports.BluetoothTransport = BluetoothTransport;
exports.DEFAULT_OBD_DATA = DEFAULT_OBD_DATA;
exports.OBDContext = OBDContext;
exports.OBDProvider = OBDProvider;
exports.OBD_PID = OBD_PID;
exports.PID_METADATA = PID_METADATA;
exports.SocketTransport = SocketTransport;
exports.parseOBDResponse = parseOBDResponse;
exports.useOBD = useOBD;
exports.useOBDConnect = useOBDConnect;
exports.useOBDContext = useOBDContext;
exports.useOBDPid = useOBDPid;
//# sourceMappingURL=index.js.map
//# sourceMappingURL=index.js.map