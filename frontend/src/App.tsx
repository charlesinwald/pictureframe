import { useState, useEffect } from 'react'
import './App.css'
import AuthScreen from './components/AuthScreen'
import AuthCallback from './components/AuthCallback'
import FolderSelector from './components/FolderSelector'
import PictureFrame from './components/PictureFrame'

type AppState = 'auth' | 'callback' | 'folders' | 'slideshow'

interface Folder {
  id: string
  name: string
  createdTime: string
}

function App() {
  const [appState, setAppState] = useState<AppState>('auth')
  const [selectedFolder, setSelectedFolder] = useState<Folder | null>(null)

  useEffect(() => {
    // Check if we're in the callback flow
    if (window.location.pathname === '/auth/callback') {
      setAppState('callback')
    } else {
      // Check if user is already authenticated
      checkAuthStatus()
    }
  }, [])

  const checkAuthStatus = async () => {
    try {
      const response = await fetch('/api/auth/status')
      const data = await response.json()
      if (data.authenticated) {
        setAppState('folders')
      }
    } catch (error) {
      console.error('Error checking auth status:', error)
    }
  }

  const handleAuthSuccess = () => {
    setAppState('folders')
  }

  const handleFolderSelected = (folder: Folder) => {
    setSelectedFolder(folder)
    setAppState('slideshow')
  }

  const handleBackToFolders = () => {
    setAppState('folders')
    setSelectedFolder(null)
  }

  const handleLogout = () => {
    setAppState('auth')
    setSelectedFolder(null)
  }

  return (
    <div className="app">
      {appState === 'auth' && <AuthScreen onAuthSuccess={handleAuthSuccess} />}
      {appState === 'callback' && <AuthCallback />}
      {appState === 'folders' && (
        <FolderSelector onFolderSelected={handleFolderSelected} onLogout={handleLogout} />
      )}
      {appState === 'slideshow' && selectedFolder && (
        <PictureFrame folder={selectedFolder} onBack={handleBackToFolders} />
      )}
    </div>
  )
}

export default App
