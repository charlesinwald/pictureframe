import { useState, useEffect, useRef } from 'react'
import './PictureFrame.css'

interface Image {
  id: string
  name: string
  mimeType: string
}

interface Folder {
  id: string
  name: string
  createdTime: string
}

interface PictureFrameProps {
  folder: Folder
  onBack: () => void
}

export default function PictureFrame({ folder, onBack }: PictureFrameProps) {
  const [images, setImages] = useState<Image[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isPlaying, setIsPlaying] = useState(true)
  const [slideInterval, setSlideInterval] = useState(5000) // 5 seconds default
  const slideTimerRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    loadImages()
  }, [folder])

  useEffect(() => {
    if (isPlaying && images.length > 0) {
      slideTimerRef.current = setInterval(() => {
        setCurrentIndex((prev) => (prev + 1) % images.length)
      }, slideInterval)
    }

    return () => {
      if (slideTimerRef.current) {
        clearInterval(slideTimerRef.current)
      }
    }
  }, [isPlaying, images.length, slideInterval])

  const loadImages = async () => {
    try {
      setLoading(true)
      setError(null)

      const response = await fetch(`/api/images/${folder.id}`)
      const data = await response.json()

      if (data.error) {
        setError(data.error)
      } else {
        setImages(data.images || [])
        setCurrentIndex(0)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load images')
    } finally {
      setLoading(false)
    }
  }

  const getCurrentImage = () => {
    if (images.length === 0) return null
    return images[currentIndex]
  }

  const getImageUrl = (fileId: string) => {
    return `/api/image/${fileId}/stream`
  }

  const handlePrevious = () => {
    setCurrentIndex((prev) => (prev - 1 + images.length) % images.length)
  }

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % images.length)
  }

  const togglePlayPause = () => {
    setIsPlaying(!isPlaying)
  }

  const handleIntervalChange = (newInterval: number) => {
    setSlideInterval(newInterval)
  }

  const currentImage = getCurrentImage()

  return (
    <div className="picture-frame">
      <div className="frame-header">
        <button className="back-button" onClick={onBack}>
          ← Back
        </button>
        <h1 className="folder-title">{folder.name}</h1>
        <div className="image-counter">
          {images.length > 0 ? `${currentIndex + 1} / ${images.length}` : 'No images'}
        </div>
      </div>

      <div className="frame-content">
        {loading && <p className="status">Loading images...</p>}

        {error && <div className="error-message">{error}</div>}

        {!loading && images.length === 0 && (
          <p className="status">No images found in this folder.</p>
        )}

        {!loading && images.length > 0 && currentImage && (
          <div className="image-display">
            <img src={getImageUrl(currentImage.id)} alt={currentImage.name} />
            <div className="image-info">{currentImage.name}</div>
          </div>
        )}
      </div>

      {!loading && images.length > 0 && (
        <div className="frame-controls">
          <div className="playback-controls">
            <button className="control-button" onClick={handlePrevious} title="Previous">
              ⬅️
            </button>
            <button className="control-button" onClick={togglePlayPause} title={isPlaying ? 'Pause' : 'Play'}>
              {isPlaying ? '⏸️' : '▶️'}
            </button>
            <button className="control-button" onClick={handleNext} title="Next">
              ➡️
            </button>
          </div>

          <div className="interval-controls">
            <label>Interval:</label>
            <select value={slideInterval} onChange={(e) => handleIntervalChange(Number(e.target.value))}>
              <option value={2000}>2 seconds</option>
              <option value={5000}>5 seconds</option>
              <option value={10000}>10 seconds</option>
              <option value={15000}>15 seconds</option>
              <option value={30000}>30 seconds</option>
            </select>
          </div>

          <button className="refresh-button" onClick={loadImages}>
            Refresh Images
          </button>
        </div>
      )}
    </div>
  )
}
