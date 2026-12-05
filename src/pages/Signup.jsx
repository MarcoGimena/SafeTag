import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { authService } from '../services/authService'

const defaultForm = {
  fullName: '',
  email: '',
  password: '',
  confirmPassword: '',
}

export default function Signup({ setUser }) {
  const navigate = useNavigate()
  const [form, setForm] = useState(defaultForm)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const handleChange = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setLoading(true)
    setError('')
    setSuccess('')

    if (!form.fullName.trim()) {
      setError('Please enter your full name.')
      setLoading(false)
      return
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      setError('Please use a valid email address.')
      setLoading(false)
      return
    }

    if (form.password.length < 6) {
      setError('Your password must be at least 6 characters long.')
      setLoading(false)
      return
    }

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match. Please check your confirmation.')
      setLoading(false)
      return
    }

    try {
      const user = await authService.signUp(form)
      setUser(user)
      setSuccess('Account created. Redirecting to your dashboard…')
      setTimeout(() => navigate('/dashboard'), 400)
    } catch (signUpError) {
      setError(signUpError.message || 'We could not create your account.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="page-shell auth-page">
      <div className="card auth-card">
        <div className="auth-header">
          <span className="eyebrow">Create your account</span>
          <h1>Sign up for SafeTag</h1>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          <label>
            Full name
            <input
              name="fullName"
              type="text"
              value={form.fullName}
              onChange={handleChange}
              placeholder="Your full name"
              required
            />
          </label>

          <label>
            Email address
            <input
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              placeholder="name@email.com"
              required
            />
          </label>

          <label>
            Password
            <input
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Create a password"
              required
            />
          </label>

          <label>
            Confirm password
            <input
              name="confirmPassword"
              type="password"
              value={form.confirmPassword}
              onChange={handleChange}
              placeholder="Confirm your password"
              required
            />
          </label>

          {error ? <p className="error-message">{error}</p> : null}
          {success ? <p className="success-message">{success}</p> : null}

          <button className="primary-btn" type="submit" disabled={loading}>
            {loading ? 'Creating account…' : 'Create Account'}
          </button>
        </form>

        <p className="auth-footer">
          Already have an account? <Link to="/login">Log in.</Link>
        </p>
      </div>
    </main>
  )
}
