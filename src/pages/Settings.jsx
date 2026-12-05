import { useNavigate } from 'react-router-dom'
import { authService } from '../services/authService'

export default function Settings({ profile, onLogout, setProfile, setLocationHistory, setUser, setBleStatus }) {
  const navigate = useNavigate()

  const handleClearHistory = () => {
    if (window.confirm('Clear all saved location history for this account? This action cannot be undone.')) {
      setLocationHistory([])
      localStorage.removeItem('safetag-location-history')
    }
  }

  const handleRenameDevice = async () => {
    const currentName = profile?.deviceName || 'SafeTag Keychain'
    const nextName = window.prompt('Rename your SafeTag device', currentName)

    if (nextName === null) return

    const trimmedName = nextName.trim()
    if (!trimmedName) {
      window.alert('Please enter a valid device name.')
      return
    }

    try {
      const updatedProfile = await authService.saveProfile({
        ...(profile || {}),
        deviceName: trimmedName,
      })
      setProfile(updatedProfile)
      window.alert('Device name updated and saved to the cloud.')
    } catch (error) {
      window.alert(error.message || 'Unable to save the device name.')
    }
  }

  const handleUpdateVisibility = () => {
    navigate('/profile-editor')
  }

  const handleEditProfile = () => {
    navigate('/profile-editor')
  }

  const handleDeleteAccount = async () => {
    if (!window.confirm('Delete your SafeTag account permanently? This cannot be undone.')) {
      return
    }

    try {
      await authService.deleteUser()
      setUser(null)
      setProfile(null)
      setBleStatus('Disconnected')
      setLocationHistory([])
      window.alert('Account deleted successfully.')
      navigate('/', { replace: true })
    } catch (error) {
      window.alert(error.message || 'Unable to delete the account.')
    }
  }

  return (
    <main className="page-shell">
      <div className="page-header">
        <div>
          <span className="eyebrow">Settings</span>
          <h1>Manage your SafeTag account</h1>
        </div>
      </div>

      <section className="card settings-card">
        <div className="settings-list">
          <div className="setting-item">
            <span>Account profile</span>
            <button type="button" className="secondary-btn" onClick={handleEditProfile}>Edit account profile</button>
          </div>
          <div className="setting-item">
            <span>Public sharing preferences</span>
            <button type="button" className="secondary-btn" onClick={handleUpdateVisibility}>Update visibility</button>
          </div>
          <div className="setting-item">
            <span>Rename the SafeTag device</span>
            <button type="button" className="secondary-btn" onClick={handleRenameDevice}>Rename</button>
          </div>
          <div className="setting-item">
            <span>Clear location history</span>
            <button type="button" className="secondary-btn" onClick={handleClearHistory}>Clear history</button>
          </div>
          <div className="setting-item">
            <span>Disconnect BLE device</span>
            <button type="button" className="secondary-btn" onClick={() => setBleStatus('Disconnected')}>Disconnect</button>
          </div>
          <div className="setting-item">
            <span>Log out</span>
            <button type="button" className="secondary-btn" onClick={onLogout}>Log out</button>
          </div>
          <div className="setting-item danger-setting">
            <span>Delete account</span>
            <button type="button" className="danger-btn" onClick={handleDeleteAccount}>Delete account</button>
          </div>
        </div>
      </section>
    </main>
  )
}
