import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { authService } from '../services/authService'

export default function Login({ setUser }) {
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState('')

  const handleChange = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setLoading(true)
    setError('')

    try {
      const user = await authService.login(form)
      setUser(user)
      setSuccess('Login successful. Redirecting to your dashboard…')
      setTimeout(() => navigate('/dashboard'), 400)
    } catch (loginError) {
      setError(loginError.message || 'Unable to log in right now.')
    } finally {
      setLoading(false)
    }
  }

  const handleReset = async () => {
    if (!form.email) {
      setError('Enter an email address before requesting a password reset.')
      return
    }

    try {
      const result = await authService.resetPassword(form.email)
      setSuccess(result.message)
      setError('')
    } catch (resetError) {
      setError(resetError.message || 'Password reset could not be sent.')
    }
  }

  return (
    <main className="page-shell auth-page">
      <div className="card auth-card">
        <div className="auth-header">
          <span className="eyebrow">Welcome back</span>
          <h1>Log in to SafeTag</h1>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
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
              placeholder="Enter your password"
              required
            />
          </label>

          {error ? <p className="error-message">{error}</p> : null}
          {success ? <p className="success-message">{success}</p> : null}

          <button className="primary-btn" type="submit" disabled={loading}>
            {loading ? 'Logging in…' : 'Log In'}
          </button>

          <button type="button" className="text-btn" onClick={handleReset}>
            Forgot Password?
          </button>
        </form>

        <p className="auth-footer">
          Need an account? <Link to="/signup">Create one.</Link>
        </p>
      </div>
    </main>
  )
}
