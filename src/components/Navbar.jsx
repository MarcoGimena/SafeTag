import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'

const navItems = [
  { label: 'Dashboard', to: '/dashboard' },
  { label: 'My SafeTag', to: '/my-safetag' },
  { label: 'Device Tracking', to: '/device-tracking' },
  { label: 'Emergency Contacts', to: '/emergency-contacts' },
  { label: 'Settings', to: '/settings' },
]

export default function Navbar({ user, onLogout, bleStatus, deviceName }) {
  const [menuOpen, setMenuOpen] = useState(false)

  const closeMenu = () => setMenuOpen(false)

  return (
    <header className="topbar">
      <div className="brand-wrap">
        <Link className="brand" to={user ? '/dashboard' : '/'} onClick={closeMenu}>
          SafeTag
        </Link>
      </div>

      <button
        type="button"
        className="mobile-menu-toggle"
        aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen((open) => !open)}
      >
        <span aria-hidden="true">{menuOpen ? '×' : '☰'}</span>
      </button>

      {user ? (
        <nav className={`main-nav ${menuOpen ? 'open' : ''}`} aria-label="Main navigation">
          {bleStatus === 'Connected' ? (
            <div className="status-pill success">{deviceName} · Connected</div>
          ) : null}
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              to={item.to}
              onClick={closeMenu}
            >
              {item.label}
            </NavLink>
          ))}
          <button
            type="button"
            className="primary-btn secondary"
            onClick={() => {
              closeMenu()
              onLogout()
            }}
          >
            Logout
          </button>
        </nav>
      ) : (
        <nav className={`main-nav ${menuOpen ? 'open' : ''}`} aria-label="Landing navigation">
          <Link className="nav-link" to="/login" onClick={closeMenu}>
            Log In
          </Link>
          <Link className="nav-link" to="/signup" onClick={closeMenu}>
            Sign Up
          </Link>
        </nav>
      )}
    </header>
  )
}
