export const BLE_CONFIG = {
  // Must match the ESP32-C6 firmware
  serviceUuid: '12345678-1234-1234-1234-123456789abc',
  characteristicUuid: '87654321-4321-4321-4321-cba987654321',
  deviceNamePrefix: 'SafeTag',
  buzzCommand: 0x01,

  // RSSI in dBm (closer to 0 = stronger). Tune by testing at 1 m, 3 m, 5+ m.
  rssi: {
    smoothingWindow: 5,
    near: -60,
    nearby: -75,
    staleAfterMs: 10000,
  },

  supportedBrowserMessage:
    'Web Bluetooth only works on Chromium browsers (Chrome/Edge) over HTTPS or localhost.',
}

export const isBleSupported = () =>
  typeof navigator !== 'undefined' &&
  'bluetooth' in navigator &&
  typeof window !== 'undefined' &&
  window.isSecureContext

// showAll = debug mode, lists every BLE device nearby
export const getRequestOptions = (showAll = false) =>
  showAll
    ? { acceptAllDevices: true, optionalServices: [BLE_CONFIG.serviceUuid] }
    : {
        filters: [
          { services: [BLE_CONFIG.serviceUuid] },
          { namePrefix: BLE_CONFIG.deviceNamePrefix },
        ],
        optionalServices: [BLE_CONFIG.serviceUuid],
      }

export const getProximityZone = (rssi) => {
  if (rssi == null) return 'Searching for device'
  if (rssi >= BLE_CONFIG.rssi.near) return 'Near'
  if (rssi >= BLE_CONFIG.rssi.nearby) return 'Nearby'
  return 'Far'
}

export const getBleStatusMessage = (connected) =>
  connected
    ? 'Connected to SafeTag'
    : 'No device connected. Connect a compatible BLE device to begin detection.'