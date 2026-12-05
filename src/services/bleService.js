import { BLE_CONFIG, getRequestOptions, getProximityZone, isBleSupported } from '../config/bleConfig'

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

// Retry the GATT connection: the first try often fails right after a disconnect
const connectGatt = async (device, tries = 3) => {
  let lastError
  for (let i = 0; i < tries; i++) {
    try {
      return await device.gatt.connect()
    } catch (err) {
      lastError = err
      await sleep(1000) // give the tag and Windows a moment, then retry
    }
  }
  throw lastError
}

export const connectToSafeTag = async ({ showAll = false } = {}) => {
  if (!isBleSupported()) {
    throw new Error(BLE_CONFIG.supportedBrowserMessage)
  }

  let device
  try {
    device = await navigator.bluetooth.requestDevice(getRequestOptions(showAll))
  } catch (error) {
    if (error.name === 'NotFoundError') {
      throw new Error('No device selected. Make sure the SafeTag is on and not connected to another device.')
    }
    throw error
  }

  try {
    await connectGatt(device)
  } catch (error) {
    throw new Error(`Could not connect to the SafeTag (${error.message}). Reset the board and try again.`)
  }

  try {
    const service = await device.gatt.getPrimaryService(BLE_CONFIG.serviceUuid)
    await service.getCharacteristic(BLE_CONFIG.characteristicUuid)
  } catch {
    device.gatt.disconnect()
    throw new Error('Connected, but the SafeTag service or characteristic was not found. Check the firmware UUIDs.')
  }

  return {
    name: 'SafeTag', // always show SafeTag, even if Windows caches an old name
    status: 'Connected',
    rssi: null, // RSSI can't be read from a live GATT connection
    bleDevice: device,
  }
}

export const buzzSafeTag = async (device) => {
  if (!device?.gatt?.connected) {
    throw new Error('SafeTag is not connected.')
  }
  const service = await device.gatt.getPrimaryService(BLE_CONFIG.serviceUuid)
  const characteristic = await service.getCharacteristic(BLE_CONFIG.characteristicUuid)
  const payload = Uint8Array.of(BLE_CONFIG.buzzCommand)

  if (characteristic.properties.write) {
    await characteristic.writeValue(payload)
  } else if (characteristic.properties.writeWithoutResponse) {
    await characteristic.writeValueWithoutResponse(payload)
  } else {
    throw new Error('The characteristic does not support writes.')
  }
  return true
}

export const disconnectSafeTag = async (device) => {
  if (device?.gatt?.connected) device.gatt.disconnect()
  return true
}

export const getProximityLabel = (rssi) => getProximityZone(rssi)

export const getBleFeatureNotice = () =>
  'The website can connect to a SafeTag only on browsers that support Web Bluetooth, and the firmware UUIDs must match the project config.'