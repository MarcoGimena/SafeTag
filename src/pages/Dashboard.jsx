import { Link } from 'react-router-dom'
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import { formatLocationText, formatTimestamp, safeTagMarkerIcon } from '../services/locationService'

export default function Dashboard({ profile, locationHistory, bleStatus, deviceName }) {
  const lastLocation = locationHistory?.[0]
  const isConnected = bleStatus === 'Connected'

  return (
    <main className="page-shell dashboard-page">
      <div className="page-header">
        <div>
          <span className="eyebrow">Dashboard</span>
          <h1>Hello, {profile?.fullName || 'SafeTag user'}</h1>
        </div>
        <Link className="primary-btn" to="/my-safetag">
          Set Up My SafeTag
        </Link>
      </div>

      <section className="status-grid">
        <div className="card status-card">
          <span className="status-label">Device name</span>
          <h3>{deviceName || profile?.deviceName || 'SafeTag Keychain'}</h3>
          <p className={isConnected ? 'success-message' : 'warning-message'}>
            {isConnected ? 'Connected' : 'Disconnected'}
          </p>
        </div>

        <div className="card status-card">
          <span className="status-label">BLE connection</span>
          <h3>{bleStatus || 'Disconnected'}</h3>
          <p>Browser detection is only as good as the device and browser support.</p>
        </div>

        <div className="card status-card">
          <span className="status-label">Last detected</span>
          <h3>{lastLocation ? formatTimestamp(lastLocation.timestamp) : 'Never detected'}</h3>
          <p>{lastLocation ? 'Device was detected near this location.' : 'No BLE detection yet.'}</p>
        </div>

        <div className="card status-card">
          <span className="status-label">Last known location</span>
          <h3>{lastLocation ? formatLocationText(lastLocation) : 'No location recorded yet.'}</h3>
          <p>{lastLocation ? 'Recorded with owner permission.' : 'Location unavailable.'}</p>
        </div>
      </section>

      <section className="dashboard-actions">
        <Link className="primary-btn" to="/device-tracking">
          Connect SafeTag
        </Link>
        <Link className="secondary-btn" to="/device-tracking">
          Find My SafeTag
        </Link>
        <Link className="secondary-btn" to="/location-history">
          View Location History
        </Link>
        <Link className="secondary-btn" to="/profile-editor">
          Edit Profile
        </Link>
      </section>

      <section className="card map-card">
        <div className="map-header">
          <h2>Last recorded location</h2>
          <Link to="/location-history">View all</Link>
        </div>

        {lastLocation ? (
          <div className="map-wrap">
            <MapContainer center={[lastLocation.latitude, lastLocation.longitude]} zoom={13} scrollWheelZoom={false}>
              <TileLayer
                attribution='&copy; OpenStreetMap contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <Marker
                position={[lastLocation.latitude, lastLocation.longitude]}
                icon={safeTagMarkerIcon}
              >
                <Popup>
                  <strong>Last detected location</strong>
                  <div>{formatTimestamp(lastLocation.timestamp)}</div>
                </Popup>
              </Marker>
            </MapContainer>
          </div>
        ) : (
          <div className="empty-state">
            <p>No location recorded yet.</p>
          </div>
        )}
      </section>
    </main>
  )
}
