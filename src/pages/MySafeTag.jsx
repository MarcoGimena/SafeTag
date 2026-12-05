import { QRCodeSVG } from 'qrcode.react'
import { useMemo } from 'react'
import { buildPublicProfileUrl } from '../services/profileService'

export default function MySafeTag({ profile }) {
  const publicUrl = useMemo(
    () => (profile?.publicId ? buildPublicProfileUrl(profile.publicId) : 'Profile not ready yet'),
    [profile],
  )

  const copyUrl = async () => {
    if (!profile?.publicId) {
      window.alert('Generate your public profile first before copying the URL.')
      return
    }

    try {
      await navigator.clipboard.writeText(publicUrl)
      window.alert('SafeTag profile URL copied to clipboard.')
    } catch {
      window.prompt('Copy this SafeTag profile URL:', publicUrl)
    }
  }

  const previewProfile = () => {
    if (!profile?.publicId) {
      window.alert('Generate your public profile first before previewing it.')
      return
    }

    window.open(publicUrl, '_blank', 'noopener,noreferrer')
  }

  return (
    <main className="page-shell">
      <div className="page-header">
        <div>
          <span className="eyebrow">My SafeTag</span>
          <h1>Set up and test your tag</h1>
        </div>
      </div>

      <section className="card tag-card">
        <div className="tag-header-row">
          <div>
            <p className="status-label">NFC tag status</p>
            <h2>{profile?.nfcStatus || 'Not Set Up'}</h2>
          </div>
          <div className="status-pill success">BLE status: {profile?.bleStatus || 'Disconnected'}</div>
        </div>

        <div className="tag-layout">
          <div className="tag-info">
            <p><strong>SafeTag device name:</strong> {profile?.deviceName || 'SafeTag Keychain'}</p>
            <p><strong>Unique profile URL:</strong> {publicUrl}</p>
            <div className="button-row">
              <button type="button" className="primary-btn" onClick={copyUrl}>
                Copy URL
              </button>
              <button type="button" className="secondary-btn" onClick={previewProfile}>
                Preview Public Profile
              </button>
            </div>
          </div>

          <div className="qr-box">
            {profile?.publicId ? <QRCodeSVG value={publicUrl} size={180} /> : <p>Generate profile first</p>}
          </div>
        </div>
      </section>
    </main>
  )
}
