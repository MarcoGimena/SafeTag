import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../supabase'

export default function ResetPassword() {
  const navigate = useNavigate()
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)
  const [checkingLink, setCheckingLink] = useState(true)
  const [recoveryReady, setRecoveryReady] = useState(false)

  useEffect(() => {
    let active = true

    const checkRecoverySession = async () => {
      try {
        const { data, error: sessionError } = await supabase.auth.getSession()
        if (!active) return

        if (sessionError || !data.session) {
          setError('This password reset link is invalid or has expired. Request a new link.')
          setRecoveryReady(false)
        } else {
          setRecoveryReady(true)
        }
      } catch {
        if (active) {
          setError('Unable to verify this password reset link.')
          setRecoveryReady(false)
        }
      } finally {
        if (active) setCheckingLink(false)
      }
    }

    checkRecoverySession()

    const { data: subscription } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') {
        setRecoveryReady(true)
        setCheckingLink(false)
      }
    })

    return () => {
      active = false
      subscription.subscription.unsubscribe()
    }
  }, [])

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setSuccess('')

    if (password.length < 6) {
      setError('Your password must be at least 6 characters long.')
      return
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setLoading(true)

    try {
      const { error: updateError } = await supabase.auth.updateUser({ password })
      if (updateError) throw updateError

      setSuccess('Password updated successfully. Redirecting to login…')
      await supabase.auth.signOut()
      setTimeout(() => navigate('/login', { replace: true }), 800)
    } catch (updateError) {
      setError(updateError.message || 'Unable to update your password.')
    } finally {
      setLoading(false)
    }
  }

  if (checkingLink) {
    return (
      <main className="page-shell auth-page">
        <div className="card auth-card">
          <p>Checking your password reset link…</p>
        </div>
      </main>
    )
  }

  return (
    <main className="page-shell auth-page">
      <div className="card auth-card">
        <div className="auth-header">
          <span className="eyebrow">Account recovery</span>
          <h1>Reset your password</h1>
        </div>

        {recoveryReady ? (
          <form className="auth-form" onSubmit={handleSubmit}>
            <label>
              New password
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter a new password"
                autoComplete="new-password"
                required
              />
            </label>

            <label>
              Confirm new password
              <input
                type="password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                placeholder="Confirm the new password"
                autoComplete="new-password"
                required
              />
            </label>

            {error ? <p className="error-message">{error}</p> : null}
            {success ? <p className="success-message">{success}</p> : null}

            <button className="primary-btn" type="submit" disabled={loading}>
              {loading ? 'Updating…' : 'Update Password'}
            </button>
          </form>
        ) : (
          <>
            {error ? <p className="error-message">{error}</p> : null}
            <button className="primary-btn" type="button" onClick={() => navigate('/login')}>
              Return to Login
            </button>
          </>
        )}
      </div>
    </main>
  )
}
