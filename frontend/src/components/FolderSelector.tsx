import { useState, useEffect } from 'react'
import './FolderSelector.css'

interface Folder {
  id: string
  name: string
  createdTime: string
}

interface FolderSelectorProps {
  onFolderSelected: (folder: Folder) => void
  onLogout: () => void
}

export default function FolderSelector({ onFolderSelected, onLogout }: FolderSelectorProps) {
  const [folders, setFolders] = useState<Folder[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    loadFolders()
  }, [])

  const loadFolders = async () => {
    try {
      setLoading(true)
      setError(null)

      const response = await fetch('/api/folders')
      const data = await response.json()

      if (data.error) {
        setError(data.error)
      } else {
        setFolders(data.folders || [])
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load folders')
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    // Clear any stored tokens
    localStorage.removeItem('auth_token')
    onLogout()
  }

  return (
    <div className="folder-selector">
      <div className="header">
        <h1>Digital Picture Frame</h1>
        <button className="logout-button" onClick={handleLogout}>
          Logout
        </button>
      </div>

      <div className="folder-container">
        <h2>Select a Folder</h2>

        {loading && <p className="status">Loading folders...</p>}

        {error && <div className="error-message">{error}</div>}

        {!loading && folders.length === 0 && (
          <p className="status">No folders found. Create a folder in Google Drive first.</p>
        )}

        {!loading && folders.length > 0 && (
          <div className="folders-grid">
            {folders.map((folder) => (
              <div
                key={folder.id}
                className="folder-card"
                onClick={() => onFolderSelected(folder)}
              >
                <div className="folder-icon">📁</div>
                <div className="folder-name">{folder.name}</div>
                <div className="folder-date">
                  {new Date(folder.createdTime).toLocaleDateString()}
                </div>
              </div>
            ))}
          </div>
        )}

        <button className="refresh-button" onClick={loadFolders}>
          Refresh Folders
        </button>
      </div>
    </div>
  )
}
