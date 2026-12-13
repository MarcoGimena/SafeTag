import { useEffect, useRef, useState } from 'react'
import { buzzSafeTag, connectToSafeTag, disconnectSafeTag } from '../services/bleService'
import { formatTimestamp, getDemoLocation } from '../services/locationService'
import { appendLocationHistory, readLocationHistory } from '../services/profileService'
import { BLE_CONFIG, getProximityZone } from '../config/bleConfig'

export default function DeviceTracking({
  profile,
  connectedDevice,
  setConnectedDevice,
  setBleStatus,
  bleStatus,
  setLocationHistory,
}) {
  const [device, setDevice] = useState(connectedDevice || null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [buzzing, setBuzzing] = useState(false)
  const [showAll, setShowAll] = useState(false)
  const [rssi, setRssi] = useState(null)
  const [lastDetected, setLastDetected] = useState(profile?.lastDetected || null)

  const samplesRef = useRef([])
  const lastSeenRef = useRef(0)

  useEffect(() => {
    setDevice(connectedDevice || null)
  }, [connectedDevice])

  // Disconnect detection + live RSSI from advertisements (when available)
  useEffect(() => {
    const ble = device?.bleDevice
    if (!ble) return

    const controller = new AbortController()
    samplesRef.current = []
    lastSeenRef.current = Date.now()

    const onAdvertisement = (event) => {
      if (typeof event.rssi !== 'number') return
      const samples = samplesRef.current
      samples.push(event.rssi)
      if (samples.length > BLE_CONFIG.rssi.smoothingWindow) samples.shift()
      lastSeenRef.current = Date.now()
      setRssi(Math.round(samples.reduce((a, b) => a + b, 0) / samples.length))
      setLastDetected(new Date().toISOString())
    }

    const onDisconnected = () => {
      setBleStatus('Disconnected')
      setRssi(null)
      samplesRef.current = []
    }

    ble.addEventListener('advertisementreceived', onAdvertisement)
    ble.addEventListener('gattserverdisconnected', onDisconnected)
    if (typeof ble.watchAdvertisements === 'function') {
      ble.watchAdvertisements({ signal: controller.signal }).catch(() => {})
    }

    const staleTimer = setInterval(() => {
      if (Date.now() - lastSeenRef.current > BLE_CONFIG.rssi.staleAfterMs) {
        samplesRef.current = []
        setRssi(null)
      }
    }, 2000)

    return () => {
      controller.abort()
      clearInterval(staleTimer)
      ble.removeEventListener('advertisementreceived', onAdvertisement)
      ble.removeEventListener('gattserverdisconnected', onDisconnected)
    }
  }, [device, setBleStatus])

  const handleConnect = async () => {
    setLoading(true)
    setError('')
    try {
      const next = await connectToSafeTag({ showAll })
      setDevice(next)
      setConnectedDevice(next)
      setBleStatus(next.status)
      setLastDetected(new Date().toISOString())

      const location = getDemoLocation()
      appendLocationHistory(location)
        .then((history) => setLocationHistory(history))
        .catch(() => setLocationHistory(readLocationHistory()))
    } catch (err) {
      setError(err.message || 'Device connection failed.')
      setBleStatus('Disconnected')
    } finally {
      setLoading(false)
    }
  }

  const handleBuzz = async () => {
    const active = device?.bleDevice
    if (!active) {
      setError('Connect the SafeTag before buzzing.')
      return
    }
    try {
      setBuzzing(true)
      setError('')
      await buzzSafeTag(active)
    } catch (err) {
      setError(err.message || 'Unable to trigger the buzzer.')
    } finally {
      setBuzzing(false)
    }
  }

  const handleDisconnect = async () => {
    try {
      await disconnectSafeTag(device?.bleDevice)
      setDevice(null)
      setConnectedDevice(null)
      setBleStatus('Disconnected')
      setRssi(null)
      setError('')
    } catch (err) {
      setError(err.message || 'Unable to disconnect the device.')
    }
  }

  const isConnected = bleStatus === 'Connected'

  return (
    <main className="page-shell device-page">
      <div className="page-header">
        <div>
          <span className="eyebrow">Device tracking</span>
          <h1>SafeTag BLE status</h1>
        </div>
      </div>

      <section className="card tracking-card">
        <div className="tracking-header">
          <div>
            <p className="status-label">Connection status</p>
            <h2>{bleStatus || 'Disconnected'}</h2>
          </div>
          <div className="signal-badge">{rssi != null ? `${rssi} dBm` : 'No RSSI'}</div>
        </div>

        <div className="device-meta">
          <div>
            <strong>Device name</strong>
            <span>{device?.name || 'Waiting for device'}</span>
          </div>
          <div>
            <strong>Proximity (approx.)</strong>
            <span>{getProximityZone(rssi)}</span>
          </div>
          <div>
            <strong>Last detected</strong>
            <span>{lastDetected ? formatTimestamp(lastDetected) : 'No successful detection yet.'}</span>
          </div>
        </div>

        <div className="button-row">
          <button className="primary-btn" type="button" onClick={handleConnect} disabled={loading || isConnected}>
            {loading ? 'Connecting…' : device && !isConnected ? 'Reconnect SafeTag' : 'Connect SafeTag'}
          </button>
          <button className="secondary-btn" type="button" onClick={handleBuzz} disabled={!isConnected || buzzing}>
            {buzzing ? 'Buzzing…' : 'Buzz Device'}
          </button>
          <button className="secondary-btn" type="button" onClick={handleDisconnect} disabled={!device}>
            Disconnect Device
          </button>
        </div>

        <label style={{ display: 'block', marginTop: 12, fontSize: 14 }}>
          <input type="checkbox" checked={showAll} onChange={(e) => setShowAll(e.target.checked)} />{' '}
          Show all Bluetooth devices (debug)
        </label>

        {error ? <p className="error-message">{error}</p> : null}

        <div className="proximity-indicator">
          <div className="orbit orbit-one" />
          <div className="orbit orbit-two" />
          <div className="orbit orbit-three" />
          <div className="signal-core" />
        </div>

        <div className="note-box">
          <h3>Important BLE note</h3>
          <p>
            Web Bluetooth works only on Chromium browsers over HTTPS or localhost. Proximity is an
            approximate estimate from signal strength (RSSI), not an exact distance.
          </p>
          <p>Service UUID: <strong>{BLE_CONFIG.serviceUuid}</strong></p>
          <p>Characteristic UUID: <strong>{BLE_CONFIG.characteristicUuid}</strong></p>
        </div>
      </section>
    </main>
  )
}