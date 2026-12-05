import { Link } from 'react-router-dom'

const steps = [
  'Attach SafeTag to your keys, bag, or other belongings.',
  'Use Bluetooth proximity detection to help locate the tagged item nearby.',
  'Let someone scan or tap the NFC tag to view the shared profile and contact details.',
]

const features = [
  { title: 'BLE tracking', text: 'Detect nearby devices with browser-based Bluetooth when supported.' },
  { title: 'NFC contact sharing', text: 'Share a public profile designed for quick return and verification.' },
  { title: 'Emergency contacts', text: 'Keep the right people available in an emergency without exposing private details.' },
  { title: 'Customizable profiles', text: 'Choose which information is public and keep private activity protected.' },
]

export default function Home() {
  return (
    <main className="page-shell landing-page">
      <section className="hero-section">
        <div className="hero-copy">
          <span className="eyebrow">Smart everyday tracking</span>
          <h1>Your belongings, one tap away.</h1>
          <p>
            SafeTag combines NFC, BLE proximity detection, and a simple emergency profile so
            students and everyday users can keep track of the things they carry most.
          </p>
          <div className="cta-row">
            <Link className="primary-btn" to="/signup">
              Get Started
            </Link>
            <Link className="secondary-btn" to="/login">
              Log In
            </Link>
            <Link className="secondary-btn" to="/signup">
              Sign Up
            </Link>
          </div>
        </div>

        <div className="hero-card card">
          <div className="status-pill success">Profile ready</div>
          <div className="mini-device">
            <div className="device-ring" />
            <div className="device-core" />
          </div>
          <div className="hero-stats">
            <div>
              <strong>BLE</strong>
              <span>Nearby detection</span>
            </div>
            <div>
              <strong>NFC</strong>
              <span>Quick profile access</span>
            </div>
            <div>
              <strong>GPS</strong>
              <span>Phone-based location</span>
            </div>
          </div>
        </div>
      </section>

      <section className="info-section">
        <div className="section-header">
          <span className="eyebrow">How it works</span>
          <h2>Simple steps for safer everyday carry.</h2>
        </div>
        <div className="steps-grid">
          {steps.map((step, index) => (
            <div key={step} className="card step-card">
              <span className="step-number">0{index + 1}</span>
              <p>{step}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="feature-section">
        <div className="section-header">
          <span className="eyebrow">Features</span>
          <h2>Built to be helpful, easy to understand, and privacy-aware.</h2>
        </div>
        <div className="feature-grid">
          {features.map((feature) => (
            <div key={feature.title} className="card feature-card">
              <div className="feature-icon">✓</div>
              <h3>{feature.title}</h3>
              <p>{feature.text}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  )
}
