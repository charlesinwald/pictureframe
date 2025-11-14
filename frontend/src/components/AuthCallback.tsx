import { useEffect, useState } from 'react'

export default function AuthCallback() {
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const handleCallback = async () => {
      try {
        const params = new URLSearchParams(window.location.search)
        const code = params.get('code')
        const state = params.get('state')
        const errorParam = params.get('error')

        if (errorParam) {
          setError(`Google OAuth Error: ${errorParam}`)
          return
        }

        if (!code) {
          setError('No authorization code received')
          return
        }

        // Send auth code to backend
        const response = await fetch('/api/auth/callback', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ code, state }),
        })

        if (response.ok) {
          // Store success state and redirect
          localStorage.setItem('auth_success', 'true')
          window.location.href = '/'
        } else {
          const errorData = await response.json()
          setError(errorData.error || 'Authentication failed')
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Authentication failed')
      } finally {
        setLoading(false)
      }
    }

    handleCallback()
  }, [])

  if (loading) {
    return (
      <div style={styles.container}>
        <div style={styles.box}>
          <h2>Authenticating...</h2>
          <p>Please wait while we complete your login</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div style={styles.container}>
        <div style={styles.box}>
          <h2>Authentication Error</h2>
          <p style={styles.error}>{error}</p>
          <a href="/" style={styles.link}>
            Return to home
          </a>
        </div>
      </div>
    )
  }

  return null
}

const styles: { [key: string]: React.CSSProperties } = {
  container: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  },
  box: {
    background: 'white',
    padding: '40px',
    borderRadius: '12px',
    textAlign: 'center',
    boxShadow: '0 10px 40px rgba(0, 0, 0, 0.2)',
  },
  error: {
    color: '#c33',
    marginBottom: '20px',
  },
  link: {
    color: '#4285f4',
    textDecoration: 'none',
    fontWeight: '500',
  },
}
