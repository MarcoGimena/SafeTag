import { useState } from 'react'
import { authService } from '../services/authService'
import { buildPublicProfileUrl } from '../services/profileService'

export default function ProfileEditor({ profile, setProfile }) {
  const [form, setForm] = useState(profile || {})
  const [message, setMessage] = useState('')

  const updateField = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }))
  }

  const updateSocial = (field, value) => {
    setForm((current) => ({
      ...current,
      socialLinks: {
        ...(current.socialLinks || {}),
        [field]: value,
      },
      ...(field === 'facebook' ? { shareFacebook: Boolean(value) } : {}),
      ...(field === 'instagram' ? { shareInstagram: Boolean(value) } : {}),
      ...(field === 'tiktok' ? { shareTikTok: Boolean(value) } : {}),
    }))
  }

  const handleSave = async (event) => {
    event.preventDefault()
    const next = { ...profile, ...form }

    try {
      const saved = await authService.saveProfile(next)
      setProfile(saved)
      setMessage('Profile updated and saved to your SafeTag cloud account.')
    } catch (error) {
      setMessage(error.message || 'Unable to save the profile.')
    }
  }

  const publicUrl = profile?.publicId ? buildPublicProfileUrl(profile.publicId) : 'Profile URL not available yet.'

  return (
    <main className="page-shell">
      <div className="page-header">
        <div>
          <span className="eyebrow">Profile</span>
          <h1>Edit your public profile</h1>
        </div>
      </div>

      <form className="card form-card" onSubmit={handleSave}>
        <div className="form-grid">
          <label>
            Full name
            <input value={form.fullName || ''} onChange={(e) => updateField('fullName', e.target.value)} />
          </label>
          <label>
            Nickname
            <input value={form.nickname || ''} onChange={(e) => updateField('nickname', e.target.value)} />
          </label>
          <label>
            Phone number
            <input value={form.phone || ''} onChange={(e) => updateField('phone', e.target.value)} />
          </label>
          <label>
            SafeTag device name
            <input value={form.deviceName || ''} onChange={(e) => updateField('deviceName', e.target.value)} />
          </label>
          <label className="full-width">
            Short description
            <textarea
              value={form.description || ''}
              onChange={(e) => updateField('description', e.target.value)}
            />
          </label>
          <label className="full-width">
            Return instructions
            <textarea
              value={form.returnInstructions || ''}
              onChange={(e) => updateField('returnInstructions', e.target.value)}
            />
          </label>
        </div>

        <div className="checkbox-grid">
          <label><input type="checkbox" checked={Boolean(form.sharePhone)} onChange={(e) => updateField('sharePhone', e.target.checked)} /> Share phone number</label>
          <label><input type="checkbox" checked={Boolean(form.shareEmergencyContacts)} onChange={(e) => updateField('shareEmergencyContacts', e.target.checked)} /> Share emergency contacts</label>
          <label><input type="checkbox" checked={Boolean(form.publicProfileEnabled)} onChange={(e) => updateField('publicProfileEnabled', e.target.checked)} /> Public profile enabled</label>
        </div>

        <div className="social-grid">
          <label>
            Facebook
            <input value={form.socialLinks?.facebook || ''} onChange={(e) => updateSocial('facebook', e.target.value)} />
          </label>
          <label>
            Instagram
            <input value={form.socialLinks?.instagram || ''} onChange={(e) => updateSocial('instagram', e.target.value)} />
          </label>
          <label>
            TikTok
            <input value={form.socialLinks?.tiktok || ''} onChange={(e) => updateSocial('tiktok', e.target.value)} />
          </label>
        </div>

        <div className="public-url-box">
          <strong>Public profile URL</strong>
          <p>{publicUrl}</p>
          <button type="button" className="secondary-btn" onClick={() => navigator.clipboard.writeText(publicUrl)}>
            Copy profile link
          </button>
        </div>

        {message ? <p className="success-message">{message}</p> : null}

        <button type="submit" className="primary-btn">Save Profile</button>
      </form>
    </main>
  )
}
