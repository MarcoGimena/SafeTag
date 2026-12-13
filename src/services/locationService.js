import L from 'leaflet'

export const safeTagMarkerIcon = L.divIcon({
  className: 'safe-tag-marker-icon',
  html: '<span class="safe-tag-pin" aria-hidden="true"></span>',
  iconSize: [36, 46],
  iconAnchor: [18, 46],
  popupAnchor: [0, -42],
})

export const DEMO_LOCATION = {
  latitude: 10.296677028044439,
  longitude: 123.90720675032229,
  accuracy: 5,
}

export const getDemoLocation = () => ({
  ...DEMO_LOCATION,
  timestamp: new Date().toISOString(),
})

export const getCurrentLocation = () => {
  return new Promise((resolve, reject) => {
    if (!('geolocation' in navigator)) {
      reject(new Error('Your browser does not support the Geolocation API.'))
      return
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
          timestamp: new Date(position.timestamp).toISOString(),
        })
      },
      (error) => {
        reject(new Error(error.message || 'Location permission was denied or unavailable.'))
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 60000,
      },
    )
  })
}

export const formatLocationText = (location) => {
  if (!location) return 'No location recorded yet.'

  return `${location.latitude.toFixed(5)}, ${location.longitude.toFixed(5)}`
}

export const formatTimestamp = (value) => {
  if (!value) return 'Not available'

  return new Date(value).toLocaleString([], {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

export const redPinMarkerIcon = L.divIcon({
  className: 'red-pin-marker-icon',
  html: '<span class="red-pin" aria-hidden="true"></span>',
  iconSize: [36, 46],
  iconAnchor: [18, 46],
  popupAnchor: [0, -42],
})
