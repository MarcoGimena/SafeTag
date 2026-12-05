import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { getPublicProfileById } from '../services/profileService'

const defaultEmergencyContacts = [
  {
    name: 'Cebu City Fire Office',
    relationship: 'Bureau of Fire Protection',
    phone: '160 - (032) 256-0541 - 256-0542 - 256-0543',
    visible: true,
  },
  {
    name: 'Emergency Rescue Unit Foundation',
    relationship: 'ERUF',
    phone: '161 - (032) 233-9300 - (032) 255-7287 - 0918 921',
    visible: true,
  },
  {
    name: 'Philippine Red Cross',
    relationship: 'Cebu Chapter',
    phone: '(032) 328-9238 - 0915 983 9829',
    visible: true,
  },
]

const defaultPublicProfile = {
  fullName: 'SafeTag User',
  phone: '',
  email: '',
  description: 'Please contact me to return this SafeTag item.',
  returnInstructions: 'Please contact the owner using the available information above.',
  publicProfileEnabled: true,
  deviceName: 'SafeTag Keychain',
  sharePhone: true,
  shareFacebook: false,
  shareInstagram: false,
  shareTikTok: false,
  socialLinks: {
    facebook: '',
    instagram: '',
    tiktok: '',
  },
  emergencyContacts: defaultEmergencyContacts,
  familyContacts: [],
}

export default function PublicProfile() {
  const { publicId } = useParams()
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true

    const loadProfile = async () => {
      try {
        const cloudProfile = await getPublicProfileById(publicId)
        if (!active) return

        setProfile(
          cloudProfile
            ? {
                ...defaultPublicProfile,
                ...cloudProfile,
                socialLinks: {
                  ...defaultPublicProfile.socialLinks,
                  ...(cloudProfile.socialLinks || {}),
                },
                familyContacts: Array.isArray(cloudProfile.familyContacts)
                  ? cloudProfile.familyContacts
                  : [],
                emergencyContacts: defaultEmergencyContacts,
              }
            : null
        )
      } catch (error) {
        if (active) setProfile(null)
      } finally {
        if (active) setLoading(false)
      }
    }

    loadProfile()
    return () => {
      active = false
    }
  }, [publicId])

  if (loading) {
    return (
      <main className="page-shell public-profile-page">
        <div className="card empty-state">
          <p>Loading SafeTag profile...</p>
        </div>
      </main>
    )
  }

  if (!profile || profile.publicProfileEnabled === false) {
    return (
      <main className="page-shell public-profile-page">
        <div className="card empty-state">
          <h1>SafeTag profile unavailable</h1>
          <p>This SafeTag profile is currently unavailable.</p>
        </div>
      </main>
    )
  }

  const socialLinks = profile.socialLinks || {}
  const description = profile.description || 'Found this item? Tap or contact the owner to return it.'
  const returnInstructions = profile.returnInstructions || 'Please contact the owner using the available information above.'
  const savedFamilyContacts = Array.isArray(profile.familyContacts) ? profile.familyContacts : []
  const visibleFamilyContacts = savedFamilyContacts.filter((item) => item.visible)
  const visibleEmergencyContacts = defaultEmergencyContacts.filter((item) => item.visible)
  const email = (profile.email || '').trim()

  const buildSocialUrl = (platform, value) => {
    if (!value) return '#'
    const trimmed = value.trim()
    if (/^https?:\/\//i.test(trimmed)) return trimmed

    const cleaned = trimmed.replace(/^@/, '')
    if (platform === 'instagram') return `https://instagram.com/${cleaned}`
    if (platform === 'facebook') return `https://facebook.com/${cleaned}`
    if (platform === 'tiktok') return `https://www.tiktok.com/@${cleaned}`
    return trimmed
  }

  const socialItems = [
    {
      key: 'instagram',
      label: 'Instagram',
      icon: '◎',
      className: 'instagram',
      value: (socialLinks.instagram || '').trim(),
      visible: Boolean((socialLinks.instagram || '').trim()),
    },
    {
      key: 'facebook',
      label: 'Facebook',
      icon: 'f',
      className: 'facebook',
      value: (socialLinks.facebook || '').trim(),
      visible: Boolean((socialLinks.facebook || '').trim()),
    },
    {
      key: 'tiktok',
      label: 'TikTok',
      icon: '♪',
      className: 'tiktok',
      value: (socialLinks.tiktok || '').trim(),
      visible: Boolean((socialLinks.tiktok || '').trim()),
    },
  ].filter((item) => item.visible && item.value)

  return (
    <main className="page-shell public-profile-page">
      <div className="profile-public-card">
        <div className="owner-profile-panel">
          <div className="owner-profile-header">
            <div className="owner-profile-badge">◌</div>
            <span>Owner's Profile</span>
          </div>

          <div className="owner-profile-row">
            <div className="owner-avatar">{(profile.fullName || 'S').slice(0, 1).toUpperCase()}</div>
            <div className="owner-profile-meta">
              <div className="owner-device-tag">{(profile.deviceName || 'SafeTag').toUpperCase()}</div>
              <h1>{profile.fullName || 'SafeTag User'}</h1>
            </div>
          </div>

          <p className="public-callout">{description}</p>

          {profile.sharePhone && profile.phone ? (
            <a className="owner-call-btn" href={`tel:${profile.phone}`}>
              Call {profile.phone}
            </a>
          ) : null}
        </div>

        {returnInstructions ? (
          <div className="public-section public-info-card">
            <div className="info-card-header">Return instructions</div>
            <p>{returnInstructions}</p>
            {email ? <a href={`mailto:${email}`} className="inline-contact-link">{email}</a> : null}
          </div>
        ) : null}

        {visibleFamilyContacts.length ? (
          <div className="public-section public-emergency-wrap">
            <div className="emergency-header-row">
              <span>In case of emergency</span>
              <span className="emergency-chevron">⌄</span>
            </div>
            <p className="emergency-subtext">Tap a button to contact a family member.</p>

            <div className="emergency-list">
              {visibleFamilyContacts.map((contact, index) => (
                <div key={`${contact.name}-${index}`} className="emergency-item family-item">
                  <div className="emergency-avatar family-avatar">{(contact.name || 'C').slice(0, 1).toUpperCase()}</div>
                  <div className="emergency-text">
                    <strong>{contact.name}</strong>
                    <span>{contact.relationship || 'Contact'}</span>
                    <a href={`tel:${contact.phone}`}>{contact.phone}</a>
                  </div>
                  <a className="emergency-call-btn" href={`tel:${contact.phone}`}>
                    Call
                  </a>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {visibleEmergencyContacts.length ? (
          <div className="public-section public-emergency-wrap">
            <div className="emergency-header-row">
              <span>Emergency hotlines</span>
              <span className="emergency-chevron">⌄</span>
            </div>
            <p className="emergency-subtext">Cebu City emergency services. Tap a number to call.</p>

            <div className="emergency-list">
              {visibleEmergencyContacts.map((contact, index) => (
                <div key={`${contact.name}-${index}`} className="emergency-item hotline-item">
                  <div className="emergency-avatar hotline-avatar">{(contact.name || 'C').slice(0, 1).toUpperCase()}</div>
                  <div className="emergency-text">
                    <strong>{contact.name}</strong>
                    <span>{contact.relationship || 'Contact'}</span>
                    <a href={`tel:${contact.phone}`}>{contact.phone}</a>
                  </div>
                  <a className="emergency-call-btn" href={`tel:${contact.phone}`}>
                    Call
                  </a>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {socialItems.length ? (
          <div className="public-section social-section">
            <h2>Find me online</h2>
            <div className="social-stack">
              {socialItems.map((item) => (
                <a
                  key={item.key}
                  className="social-row"
                  href={buildSocialUrl(item.key, item.value)}
                  target="_blank"
                  rel="noreferrer"
                >
                  <div className={`social-icon ${item.className}`}>{item.icon}</div>
                  <div className="social-meta">
                    <span>{item.label}</span>
                    <strong>{item.value}</strong>
                  </div>
                  <span className="social-arrow">›</span>
                </a>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </main>
  )
}
