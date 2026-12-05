import { useState } from 'react'
import { authService } from '../services/authService'

const emptyContact = {
  name: '',
  relationship: '',
  phone: '',
  visible: true,
}

export default function EmergencyContacts({ profile, setProfile }) {
  const [contacts, setContacts] = useState(Array.isArray(profile?.familyContacts) ? profile.familyContacts : [])
  const [draft, setDraft] = useState(emptyContact)

  const handleChange = (field, value) => {
    setDraft((current) => ({ ...current, [field]: value }))
  }

  const handleSave = async () => {
    const nextProfile = {
      ...profile,
      familyContacts: contacts,
      emergencyContacts: [],
    }

    try {
      const saved = await authService.saveProfile(nextProfile)
      setProfile(saved)
    } catch (error) {
      window.alert(error.message || 'Unable to save emergency contacts.')
    }
  }

  const handleAdd = () => {
    if (!draft.name || !draft.phone) {
      return
    }

    const next = [...contacts, { ...draft }]
    setContacts(next)
    setDraft(emptyContact)
  }

  const handleDelete = (index) => {
    const next = contacts.filter((_, itemIndex) => itemIndex !== index)
    setContacts(next)
  }

  return (
    <main className="page-shell">
      <div className="page-header">
        <div>
          <span className="eyebrow">Emergency contacts</span>
          <h1>Keep trusted people ready.</h1>
        </div>
      </div>

      <section className="card contact-form-card">
        <h2>Add a contact</h2>
        <div className="form-grid small-grid">
          <label>
            Contact name
            <input value={draft.name} onChange={(e) => handleChange('name', e.target.value)} />
          </label>
          <label>
            Relationship
            <input value={draft.relationship} onChange={(e) => handleChange('relationship', e.target.value)} />
          </label>
          <label>
            Phone number
            <input value={draft.phone} onChange={(e) => handleChange('phone', e.target.value)} />
          </label>
          <label className="checkbox-inline">
            <input type="checkbox" checked={draft.visible} onChange={(e) => handleChange('visible', e.target.checked)} />
            Visible on public profile
          </label>
        </div>

        <div className="button-row">
          <button type="button" className="primary-btn" onClick={handleAdd}>Add Contact</button>
          <button type="button" className="secondary-btn" onClick={handleSave}>Save Changes</button>
        </div>
      </section>

      <section className="contact-list">
        {contacts.length ? (
          contacts.map((contact, index) => (
            <div key={`${contact.name}-${index}`} className="card contact-card">
              <div>
                <span className="status-label">Contact</span>
                <h3>{contact.name}</h3>
              </div>
              <p><strong>Relationship:</strong> {contact.relationship || 'Not specified'}</p>
              <p><strong>Phone:</strong> {contact.phone || 'Not provided'}</p>
              <p><strong>Visible:</strong> {contact.visible ? 'Yes' : 'No'}</p>
              <button type="button" className="text-btn" onClick={() => handleDelete(index)}>
                Remove
              </button>
            </div>
          ))
        ) : (
          <div className="card empty-state">
            <p>No emergency contacts added yet.</p>
          </div>
        )}
      </section>
    </main>
  )
}
