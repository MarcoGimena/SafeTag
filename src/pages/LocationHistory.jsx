import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import { formatLocationText, formatTimestamp, safeTagMarkerIcon } from '../services/locationService'

export default function LocationHistory({ locationHistory }) {
  return (
    <main className="page-shell location-page">
      <div className="page-header">
        <div>
          <span className="eyebrow">Location history</span>
          <h1>Recent SafeTag detections</h1>
        </div>
      </div>

      {locationHistory.length ? (
        <>
          <section className="card map-card">
            <div className="map-wrap small-map">
              <MapContainer
                center={[locationHistory[0].latitude, locationHistory[0].longitude]}
                zoom={12}
                scrollWheelZoom={false}
              >
                <TileLayer
                  attribution='&copy; OpenStreetMap contributors'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                {locationHistory.map((item, index) => (
                  <Marker
                    key={`${item.timestamp}-${index}`}
                    position={[item.latitude, item.longitude]}
                    icon={safeTagMarkerIcon}
                  >
                    <Popup>
                      <strong>{formatTimestamp(item.timestamp)}</strong>
                      <div>{formatLocationText(item)}</div>
                    </Popup>
                  </Marker>
                ))}
              </MapContainer>
            </div>
          </section>

          <section className="history-list">
            {locationHistory.map((item, index) => (
              <div key={`${item.timestamp}-${index}`} className="card history-item">
                <div>
                  <span className="status-label">Detected</span>
                  <h3>{formatTimestamp(item.timestamp)}</h3>
                </div>
                <div>
                  <span className="status-label">Coordinates</span>
                  <p>{formatLocationText(item)}</p>
                </div>
                <div>
                  <span className="status-label">Accuracy</span>
                  <p>{item.accuracy ? `${item.accuracy.toFixed(0)} m` : 'Unavailable'}</p>
                </div>
              </div>
            ))}
          </section>
        </>
      ) : (
        <div className="card empty-state">
          <p>No location recorded yet.</p>
        </div>
      )}
    </main>
  )
}
