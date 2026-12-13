import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Suspense, lazy, useEffect, useState } from 'react'
import Navbar from './components/Navbar'
import ProtectedRoute from './components/ProtectedRoute'
import { authService } from './services/authService'
import { readLocationHistory, writeJSON } from './services/profileService'
import { getDemoLocation } from './services/locationService'
import { supabase } from './supabase'

const Home = lazy(() => import('./pages/Home'))
const Login = lazy(() => import('./pages/Login'))
const Signup = lazy(() => import('./pages/Signup'))
const Dashboard = lazy(() => import('./pages/Dashboard'))
const DeviceTracking = lazy(() => import('./pages/DeviceTracking'))
const LocationHistory = lazy(() => import('./pages/LocationHistory'))
const ProfileEditor = lazy(() => import('./pages/ProfileEditor'))
const PublicProfile = lazy(() => import('./pages/PublicProfile'))
const EmergencyContacts = lazy(() => import('./pages/EmergencyContacts'))
const Settings = lazy(() => import('./pages/Settings'))
const MySafeTag = lazy(() => import('./pages/MySafeTag'))
const ResetPassword = lazy(() => import('./pages/ResetPassword'))

const routeFallback = (
  <div className="page-shell">
    <div className="card empty-state">
      <p>Loading page...</p>
    </div>
  </div>
)

function App() {
  const [user, setUser] = useState(() => authService.getCurrentUser())
  const [profile, setProfile] = useState(() => authService.getUserProfile())
  const [locationHistory, setLocationHistory] = useState(() => {
    const storedHistory = readLocationHistory()
    return storedHistory.length ? storedHistory : [getDemoLocation()]
  })
  const [bleStatus, setBleStatus] = useState(profile?.bleStatus || 'Disconnected')
  const [connectedBleDevice, setConnectedBleDevice] = useState(null)

  useEffect(() => {
    writeJSON('safetag-location-history', locationHistory)
  }, [locationHistory])

  useEffect(() => {
    let active = true

    const restore = async () => {
      const restoredUser = await authService.restoreSession()
      if (!active) return

      if (restoredUser) {
        setUser(restoredUser)
        setProfile(restoredUser.profile)
        setBleStatus(restoredUser.profile?.bleStatus || 'Disconnected')
      } else {
        setUser(null)
        setProfile(null)
      }
    }

    restore()

    const { data: subscription } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session?.user) {
        setUser(null)
        setProfile(null)
      }
    })

    return () => {
      active = false
      subscription.subscription.unsubscribe()
    }
  }, [])

  useEffect(() => {
    const currentUser = authService.getCurrentUser()
    const currentProfile = authService.getUserProfile()
    if (currentUser) {
      setUser(currentUser)
    }
    if (currentProfile) {
      setProfile(currentProfile)
      setBleStatus(currentProfile.bleStatus || 'Disconnected')
    }
  }, [])

  useEffect(() => {
    const nextProfile = authService.getUserProfile()
    if (nextProfile) {
      setProfile(nextProfile)
    }
  }, [user])

  useEffect(() => {
    if (profile) {
      setProfile((current) => ({ ...current, bleStatus }))
    }
  }, [bleStatus])

  const handleLogout = async () => {
    await authService.logout()
    setUser(null)
    setProfile(null)
    setBleStatus('Disconnected')
    setConnectedBleDevice(null)
    setLocationHistory([])
    window.location.href = '/'
  }

  return (
    <BrowserRouter>
      <div className="app-shell">
        <Navbar
          user={user}
          onLogout={handleLogout}
          bleStatus={bleStatus}
          deviceName={connectedBleDevice?.name || profile?.deviceName || 'SafeTag'}
        />
        <Suspense fallback={routeFallback}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={user ? <Navigate to="/dashboard" replace /> : <Login setUser={setUser} />} />
            <Route path="/signup" element={user ? <Navigate to="/dashboard" replace /> : <Signup setUser={setUser} />} />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute user={user}>
                  <Dashboard profile={profile} locationHistory={locationHistory} bleStatus={bleStatus} deviceName={profile?.deviceName} />
                </ProtectedRoute>
              }
            />
            <Route
              path="/device-tracking"
              element={
                <ProtectedRoute user={user}>
                  <DeviceTracking
                    profile={profile}
                    connectedDevice={connectedBleDevice}
                    setConnectedDevice={setConnectedBleDevice}
                    setBleStatus={setBleStatus}
                    bleStatus={bleStatus}
                    setLocationHistory={setLocationHistory}
                  />
                </ProtectedRoute>
              }
            />
            <Route
              path="/location-history"
              element={
                <ProtectedRoute user={user}>
                  <LocationHistory locationHistory={locationHistory} />
                </ProtectedRoute>
              }
            />
            <Route
              path="/profile-editor"
              element={
                <ProtectedRoute user={user}>
                  <ProfileEditor profile={profile} setProfile={setProfile} />
                </ProtectedRoute>
              }
            />
            <Route
              path="/emergency-contacts"
              element={
                <ProtectedRoute user={user}>
                  <EmergencyContacts profile={profile} setProfile={setProfile} />
                </ProtectedRoute>
              }
            />
            <Route
              path="/settings"
              element={
                <ProtectedRoute user={user}>
                  <Settings
                    profile={profile}
                    onLogout={handleLogout}
                    setProfile={setProfile}
                    setLocationHistory={setLocationHistory}
                    setUser={setUser}
                    setBleStatus={setBleStatus}
                  />
                </ProtectedRoute>
              }
            />
            <Route
              path="/my-safetag"
              element={
                <ProtectedRoute user={user}>
                  <MySafeTag profile={profile} />
                </ProtectedRoute>
              }
            />
            <Route path="/profile/:publicId" element={<PublicProfile />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </div>
    </BrowserRouter>
  )
}

export default App
