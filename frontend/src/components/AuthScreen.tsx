import { useState } from 'react'
import './AuthScreen.css'

interface AuthScreenProps {
  onAuthSuccess: () => void
}

export default function AuthScreen({ onAuthSuccess }: AuthScreenProps) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleGoogleAuth = async () => {
    try {
      setLoading(true)
      setError(null)

      // Get auth URL from backend
      const response = await fetch('/api/auth/url')
      const data = await response.json()

      if (data.error) {
        setError(data.error)
        return
      }

      // Redirect to Google OAuth URL
      // Google will redirect back to http://localhost:3000/auth/callback
      window.location.href = data.auth_url
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed')
      setLoading(false)
    }
  }

  return (
    <div className="auth-screen">
      <div className="auth-container">
        <h1>Digital Picture Frame</h1>
        <p className="subtitle">Connect your Google Drive</p>

        {error && <div className="error-message">{error}</div>}

        <button
          className="google-auth-button"
          onClick={handleGoogleAuth}
          disabled={loading}
        >
          {loading ? 'Connecting...' : 'Sign in with Google'}
        </button>

        <p className="info-text">
          This app will help you display your favorite photos from Google Drive as a digital
          picture frame.
        </p>
      </div>
    </div>
  )
}
